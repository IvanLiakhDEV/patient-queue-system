import mongoose, { Schema, model, InferSchemaType } from 'mongoose';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

const workingDaySchema = new Schema(
    {
        dayOfWeek: {
            type: Number,
            required: true,
            min: 0,
            max: 6,
        },
        startTime: {
            type: String,
            required: true,
            match: timeRegex,
        },
        endTime: {
            type: String,
            required: true,
            match: timeRegex,
        },
    },
    { _id: false },
);

const doctorSchema = new Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        specialty: {
            type: String,
            required: true,
            minLength: [2, 'Занадто коротка спеціальність'],
            maxLength: [120, 'Занадто довга спеціальність'],
            trim: true,
        },
        appointmentDuration: {
            type: Number,
            required: true,
            min: [5, 'Тривалість прийому має бути не менше 5 хв'],
            max: [120, 'Тривалість прийому завелика'],
        },
        cabinet: {
            type: String,
            required: true,
            maxLength: [30, 'Назва кабінету задовга'],
            trim: true,
        },
        floor: {
            type: String,
            required: true,
            maxLength: [10, 'Назва поверху занадто довга'],
            trim: true,
        },
        schedule: {
            type: [workingDaySchema],
            default: [],
        },
        cabinetVerified: { type: Boolean, select: false },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true },
);

doctorSchema.index(
    { floor: 1, cabinet: 1 },
    { unique: true, partialFilterExpression: { isActive: true, cabinetVerified: true } },
);

export const CABINET_CONFLICT = 'Цей кабінет на вказаному поверсі вже зайнятий іншим лікарем';

export type WorkingDay = InferSchemaType<typeof workingDaySchema>;
export type DoctorDocument = InferSchemaType<typeof doctorSchema>;

export const Doctor = model('Doctor', doctorSchema);
