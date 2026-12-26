import type { ClientSession, Types } from 'mongoose';
import { Ticket } from '../models/Ticket.js';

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
