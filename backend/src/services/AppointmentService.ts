import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { Appointment } from '../models/Appointment.js';
import { Doctor } from '../models/Doctor.js';
import { getClinicDateString } from '../utils/dateTime.js';
import { AppError } from '../utils/error.js';
import { generateSlotsForDay } from './SlotService.js';

const isMongoDuplicateError = (err: unknown): boolean => {
    return typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
};

export const createAppointment = async (patientId: string, doctorId: string, startTime: Date) => {
    const now = new Date();
    if (startTime.getTime() <= now.getTime()) {
        throw new AppError('Неможливо записатися на минулий час', 400);
    }

    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true })
        .select('appointmentDuration schedule')
        .lean();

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

    try {
        return await Appointment.create({
            patientId,
            doctorId,
            startTime,
            endTime,
        });
    } catch (err) {
        if (isMongoDuplicateError(err)) {
            throw new AppError('Цей слот уже зайнятий. Оберіть інший час', 409);
        }
        throw err;
    }
};
