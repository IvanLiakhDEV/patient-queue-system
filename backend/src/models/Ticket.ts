import mongoose, { InferSchemaType, Schema, model } from 'mongoose';

export const TICKET_STATUSES = ['waiting', 'called', 'in_progress', 'completed', 'no_show', 'cancelled'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ['normal', 'urgent'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

const ticketSchema = new Schema(
    {
        appointmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Appointment',
            required: true,
            unique: true,
        },
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Doctor',
            required: true,
        },
        number: {
            type: Number,
            required: true,
            min: 1,
        },
        status: {
            type: String,
            enum: TICKET_STATUSES,
            default: 'waiting',
            required: true,
        },
        priority: {
            type: String,
            enum: TICKET_PRIORITIES,
            default: 'normal',
            required: true,
        },
        date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/,
        },
        calledAt: {
            type: Date,
            default: null,
        },
        completedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true },
);

ticketSchema.set('toJSON', { versionKey: false });

ticketSchema.index({ doctorId: 1, date: 1, number: 1 }, { unique: true });
ticketSchema.index({ doctorId: 1, date: 1, status: 1 });

ticketSchema.index(
    { doctorId: 1, date: 1 },
    { unique: true, partialFilterExpression: { status: 'called' } },
);

export type TicketDocument = InferSchemaType<typeof ticketSchema>;

export const Ticket = model('Ticket', ticketSchema);
