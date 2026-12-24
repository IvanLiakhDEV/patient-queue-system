import mongoose, { Schema, model, InferSchemaType } from 'mongoose';

export const APPOINTMENT_STATUSES = ['booked', 'cancelled', 'completed', 'no_show'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

const appointmentSchema = new Schema(
    {
        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Doctor',
            required: true,
        },
        startTime: {
            type: Date,
            required: true,
        },
        endTime: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: APPOINTMENT_STATUSES,
            default: 'booked',
            required: true,
        },
    },
    { timestamps: true },
);

appointmentSchema.pre('validate', function () {
    if (this.startTime && this.endTime && this.endTime <= this.startTime) {
        this.invalidate('endTime', 'Час завершення прийому має бути пізніше часу початку');
    }
});

appointmentSchema.set('toJSON', { versionKey: false });

appointmentSchema.index(
    { doctorId: 1, startTime: 1 },
    {
        unique: true,
        partialFilterExpression: { status: 'booked' },
    },
);

appointmentSchema.index({ patientId: 1, startTime: 1 });

export type AppointmentDocument = InferSchemaType<typeof appointmentSchema>;

export const Appointment = model('Appointment', appointmentSchema);
