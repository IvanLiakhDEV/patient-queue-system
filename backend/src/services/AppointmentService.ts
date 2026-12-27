import mongoose, { type QueryFilter } from 'mongoose';
import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { Appointment, type AppointmentDocument } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { getClinicDateString } from '../utils/dateTime.js';
import { AppError } from '../utils/error.js';
import { type GetMyAppointmentsQuery } from '../zodSchemas/appointmentSchema.js';
import { generateSlotsForDay } from './SlotService.js';
import { cancelTicketByAppointmentId, createTicketForAppointment } from './TicketService.js';

const isMongoDuplicateError = (err: unknown): boolean => {
    return typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
};

export const createAppointment = async (patientId: string, doctorId: string, startTime: Date) => {
    const now = new Date();
    if (startTime.getTime() <= now.getTime()) {
        throw new AppError('Неможливо записатися на минулий час', 400);
    }

    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }).select('appointmentDuration schedule').lean();

    if (!doctor) {
        throw new AppError('Лікаря не знайдено', 404);
    }

    const clinicDate = getClinicDateString(startTime, CLINIC_TIMEZONE);
    const validSlots = generateSlotsForDay({
        date: clinicDate,
        schedule: doctor.schedule,
        appointmentDuration: doctor.appointmentDuration,
        now,
        timeZone: CLINIC_TIMEZONE,
    });

    const isSlotOnGrid = validSlots.some(slot => new Date(slot.startTime).getTime() === startTime.getTime());
    if (!isSlotOnGrid) {
        throw new AppError('Обраний час не входить до доступного графіка лікаря', 400);
    }

    const endTime = new Date(startTime.getTime() + doctor.appointmentDuration * 60_000);

    // Якщо графік чи тривалість прийому лікаря змінилися, індекс startTime сам по собі не зловить перетин інтервалів
    const hasOverlappingAppointment = await Appointment.exists({
        doctorId,
        status: 'booked',
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
    });

    if (hasOverlappingAppointment) {
        throw new AppError('Цей час перетинається з уже існуючим записом', 409);
    }

    try {
        const appointment = await Appointment.create({
            patientId,
            doctorId,
            startTime,
            endTime,
        });

        const todayDate = getClinicDateString(now, CLINIC_TIMEZONE);
        if (clinicDate === todayDate) {
            await createTicketForAppointment(appointment._id, doctorId, clinicDate);
        }

        return appointment;
    } catch (err) {
        if (isMongoDuplicateError(err)) {
            throw new AppError('Цей слот уже зайнятий. Оберіть інший час', 409);
        }
        throw err;
    }
};

export const getMyAppointments = async (patientId: string, { filter, page, limit }: GetMyAppointmentsQuery) => {
    const now = new Date();
    const isUpcoming = filter === 'upcoming';

    const queryFilter: QueryFilter<AppointmentDocument> = isUpcoming
        ? { patientId, status: 'booked', startTime: { $gte: now } }
        : { patientId, $or: [{ status: { $ne: 'booked' } }, { startTime: { $lt: now } }] };

    const sortOrder = isUpcoming ? 1 : -1;
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
        Appointment.find(queryFilter)
            .populate({
                path: 'doctorId',
                select: 'specialty cabinet floor appointmentDuration userId',
                populate: {
                    path: 'userId',
                    select: 'firstName lastName',
                },
            })
            .sort({ startTime: sortOrder })
            .skip(skip)
            .limit(limit)
            .lean(),
        Appointment.countDocuments(queryFilter),
    ]);

    return {
        appointments,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const cancelAppointment = async (appointmentId: string, patientId: string) => {
    return mongoose.connection.transaction(async session => {
        const appointment = await Appointment.findById(appointmentId).session(session);
        if (!appointment) {
            throw new AppError('Запис не знайдено', 404);
        }

        if (appointment.patientId.toString() !== patientId) {
            throw new AppError('Доступ заборонено: це не ваш запис', 403);
        }

        if (appointment.status !== 'booked') {
            throw new AppError('Можна скасувати лише активний запис', 400);
        }

        if (appointment.startTime.getTime() <= Date.now()) {
            throw new AppError('Неможливо скасувати запис, час якого вже минув', 400);
        }

        appointment.status = 'cancelled';
        await appointment.save({ session });
        await cancelTicketByAppointmentId(appointment._id, session);
        return appointment;
    });
};
