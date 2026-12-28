import type { ClientSession, Types } from 'mongoose';
import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { Appointment } from '../models/Appointment.js';
import { Ticket } from '../models/Ticket.js';
import { getClinicDateString, getClinicDayRangeUtc } from '../utils/dateTime.js';

export const getNextTicketNumber = async (
    doctorId: string | Types.ObjectId,
    date: string,
    session?: ClientSession,
): Promise<number> => {
    const lastTicket = await Ticket.findOne({ doctorId, date })
        .sort({ number: -1 })
        .select('number')
        .session(session ?? null)
        .lean();

    return (lastTicket?.number ?? 0) + 1;
};

export interface GenerateDailyTicketsResult {
    date: string;
    createdCount: number;
    totalTickets: number;
}

export const generateDailyTickets = async (dateStr?: string): Promise<GenerateDailyTicketsResult> => {
    const targetDate = dateStr ?? getClinicDateString(new Date(), CLINIC_TIMEZONE);
    const { dayStartUtc, dayEndUtc } = getClinicDayRangeUtc(targetDate, CLINIC_TIMEZONE);

    const appointments = await Appointment.find({
        status: 'booked',
        startTime: { $gte: dayStartUtc, $lt: dayEndUtc },
    })
        .sort({ startTime: 1 })
        .select('_id doctorId')
        .lean();

    if (appointments.length === 0) {
        return { date: targetDate, createdCount: 0, totalTickets: 0 };
    }

    const existingTickets = await Ticket.find({
        appointmentId: { $in: appointments.map(appointment => appointment._id) },
    })
        .select('appointmentId')
        .lean();

    const existingAppointmentIds = new Set(existingTickets.map(ticket => ticket.appointmentId.toString()));
    const pendingAppointments = appointments.filter(
        appointment => !existingAppointmentIds.has(appointment._id.toString()),
    );

    if (pendingAppointments.length === 0) {
        return {
            date: targetDate,
            createdCount: 0,
            totalTickets: existingTickets.length,
        };
    }

    const uniqueDoctorIds = [...new Set(pendingAppointments.map(appointment => appointment.doctorId.toString()))];
    const nextNumberByDoctor = new Map<string, number>();

    await Promise.all(
        uniqueDoctorIds.map(async doctorId => {
            const nextNumber = await getNextTicketNumber(doctorId, targetDate);
            nextNumberByDoctor.set(doctorId, nextNumber);
        }),
    );

    const ticketsToInsert = pendingAppointments.map(appointment => {
        const doctorKey = appointment.doctorId.toString();
        const number = nextNumberByDoctor.get(doctorKey) ?? 1;
        nextNumberByDoctor.set(doctorKey, number + 1);

        return {
            appointmentId: appointment._id,
            doctorId: appointment.doctorId,
            number,
            date: targetDate,
        };
    });

    await Ticket.insertMany(ticketsToInsert, { ordered: false });

    return {
        date: targetDate,
        createdCount: ticketsToInsert.length,
        totalTickets: existingTickets.length + ticketsToInsert.length,
    };
};

export const createTicketForAppointment = async (
    appointmentId: string | Types.ObjectId,
    doctorId: string | Types.ObjectId,
    date: string,
) => {
    const existing = await Ticket.findOne({ appointmentId });
    if (existing) {
        return existing;
    }

    for (let attempt = 0; attempt < 3; attempt++) {
        const number = await getNextTicketNumber(doctorId, date);
        try {
            return await Ticket.create({
                appointmentId,
                doctorId,
                number,
                date,
            });
        } catch (err: unknown) {
            const isDuplicate = typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
            if (!isDuplicate || attempt === 2) {
                throw err;
            }
        }
    }
};

export const cancelTicketByAppointmentId = async (
    appointmentId: string | Types.ObjectId,
    session?: ClientSession,
) => {
    return Ticket.findOneAndUpdate(
        {
            appointmentId,
            status: { $in: ['waiting', 'called', 'in_progress'] },
        },
        { status: 'cancelled' },
        { new: true, session: session ?? null },
    );
};

export const getMyTickets = async (patientId: string) => {
    const todayDate = getClinicDateString(new Date(), CLINIC_TIMEZONE);
    const { dayStartUtc, dayEndUtc } = getClinicDayRangeUtc(todayDate, CLINIC_TIMEZONE);

    const appointments = await Appointment.find({
        patientId,
        status: { $in: ['booked', 'completed', 'no_show'] },
        startTime: { $gte: dayStartUtc, $lt: dayEndUtc },
    })
        .select('_id')
        .lean();

    if (appointments.length === 0) {
        return [];
    }

    const tickets = await Ticket.find({
        date: todayDate,
        appointmentId: { $in: appointments.map(appointment => appointment._id) },
        status: { $ne: 'cancelled' },
    })
        .populate('appointmentId', 'startTime endTime status')
        .populate<{ doctorId: { _id: Types.ObjectId; appointmentDuration: number } | null }>({
            path: 'doctorId',
            select: 'specialty cabinet floor appointmentDuration userId',
            populate: {
                path: 'userId',
                select: 'firstName lastName',
            },
        })
        .sort({ number: 1 })
        .lean();

    return Promise.all(
        tickets.map(async ticket => {
            const doctor = ticket.doctorId;
            if (ticket.status !== 'waiting' || !doctor) return ticket;

            const ahead = await Ticket.countDocuments({
                doctorId: doctor._id,
                date: todayDate,
                status: 'waiting',
                number: { $lt: ticket.number },
            });

            return {
                ...ticket,
                queuePosition: ahead + 1,
                estimatedWaitMinutes: ahead * doctor.appointmentDuration,
            };
        }),
    );
};
