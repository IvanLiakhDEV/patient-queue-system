import { z } from 'zod';

export const generateTicketsSchema = z
    .object({
        date: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата має бути у форматі YYYY-MM-DD')
            .refine(val => {
                const parsed = new Date(`${val}T00:00:00.000Z`);
                return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
            }, 'Некоректна календарна дата')
            .optional(),
    })
    .optional()
    .default({});

export type GenerateTicketsBody = z.infer<typeof generateTicketsSchema>;
