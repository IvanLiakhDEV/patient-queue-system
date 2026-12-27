import { Appointment } from '../models/Appointment.js';
import mongoose, { type ClientSession } from 'mongoose';
import { Doctor } from '../models/Doctor.js';
import { Ticket } from '../models/Ticket.js';
import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { getClinicDateString } from '../utils/dateTime.js';
import { AppError } from '../utils/error.js';

const queueScope = async (userId: string) => {
    const doctor = await Doctor.findOne({ userId, isActive: true }).select('_id').lean();
    if (!doctor) throw new AppError('Активний профіль лікаря не знайдено', 403);
    return { doctorId: doctor._id, date: getClinicDateString(new Date(), CLINIC_TIMEZONE) };
};

const queueOrder = { number: 1 } as const;

type Visit = {
    startTime: Date;
    patientId: { firstName: string; lastName: string } | null;
};

export const getQueue = async (userId: string) => {
    const scope = await queueScope(userId);
    const tickets = await Ticket.find({ ...scope, status: { $ne: 'cancelled' } })
        .select('number status calledAt completedAt appointmentId')
        .sort(queueOrder)
        .populate<{ appointmentId: Visit | null }>({
            path: 'appointmentId',
            match: { doctorId: scope.doctorId },
            select: 'startTime patientId',
            populate: { path: 'patientId', select: 'firstName lastName -_id' },
        })
        .lean();

    const items = tickets.map(({ appointmentId, ...ticket }) => ({
        ...ticket,
        patient: appointmentId?.patientId ?? null,
        startTime: appointmentId?.startTime ?? null,
    }));
    return {
        date: scope.date,
        currentTicket: items.find(t => t.status === 'called') ?? null,
        waitingTickets: items.filter(t => t.status === 'waiting'),
        finishedTickets: items.filter(t => t.status === 'completed' || t.status === 'no_show'),
    };
};

type QueueScope = Awaited<ReturnType<typeof queueScope>>;

const callNextTicket = async (scope: QueueScope, session: ClientSession) => {
    const current = await Ticket.exists({ ...scope, status: 'called' }).session(session);
    if (current) throw new AppError('Пацієнта вже викликано', 409);

    return Ticket.findOneAndUpdate(
        { ...scope, status: 'waiting' },
        { status: 'called', calledAt: new Date() },
        { sort: queueOrder, returnDocument: 'after', session },
    ).select('number status calledAt completedAt');
};

export const callNext = async (userId: string) => {
    const scope = await queueScope(userId);
    return mongoose.connection.transaction(async session => ({
        nextTicket: await callNextTicket(scope, session),
    }));
};

export const finishCurrentTicket = async (userId: string, ticketId: string, status: 'completed' | 'no_show') => {
    const scope = await queueScope(userId);
    return mongoose.connection.transaction(async session => {
        const ticket = await Ticket.findOne({ ...scope, _id: ticketId })
            .select('appointmentId number status calledAt completedAt')
            .session(session);
        if (!ticket) throw new AppError('Талон не знайдено', 404);
        if (ticket.status !== 'called') {
            throw new AppError('Талон не є поточним', 409);
        }

        const result = await Appointment.updateOne(
            { _id: ticket.appointmentId, doctorId: scope.doctorId, status: 'booked' },
            { status },
            { session },
        );
        if (!result.matchedCount) throw new AppError('Активний запис не знайдено', 409);

        ticket.status = status;
        if (status === 'completed') ticket.completedAt = new Date();
        await ticket.save({ session });
        const nextTicket = await callNextTicket(scope, session);
        return { finishedTicket: ticket, nextTicket };
    });
};
