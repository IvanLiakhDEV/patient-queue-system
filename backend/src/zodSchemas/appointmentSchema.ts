import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createAppointmentSchema = z.object({
    doctorId: z.string().regex(objectIdRegex, 'Некоректний ID лікаря'),
    startTime: z.iso
        .datetime({ offset: true, message: 'Некоректний формат дати та часу початку прийому' })
        .transform(val => new Date(val)),
});

export const appointmentIdParamsSchema = z.object({
    id: z.string().regex(objectIdRegex, 'Некоректний ID запису'),
});

export const getMyAppointmentsQuerySchema = z.object({
    filter: z.enum(['upcoming', 'history']).default('upcoming'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const getDoctorSlotsQuerySchema = z.object({
    date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата має бути у форматі YYYY-MM-DD')
        .refine(val => {
            const parsed = new Date(`${val}T00:00:00.000Z`);
            return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
        }, 'Некоректна календарна дата'),
});

export type CreateAppointmentBody = z.infer<typeof createAppointmentSchema>;
export type AppointmentIdParams = z.infer<typeof appointmentIdParamsSchema>;
export type GetMyAppointmentsQuery = z.infer<typeof getMyAppointmentsQuerySchema>;
export type GetDoctorSlotsQuery = z.infer<typeof getDoctorSlotsQuerySchema>;
