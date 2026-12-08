import { Types } from 'mongoose';
import { z } from 'zod';
import { timeToMinutes } from '../utils/timeToMinutes.js';

const hhmmSchema = z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Час має бути у форматі HH:mm');

const userIdSchema = z
    .string()
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, 'Некоректний ID користувача')
    .transform(val => new Types.ObjectId(val));

export const workingDaySchema = z
    .object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: hhmmSchema,
        endTime: hhmmSchema,
    })
    .refine(day => timeToMinutes(day.startTime) < timeToMinutes(day.endTime), {
        message: 'Час початку робочого дня має бути раніше часу завершення',
        path: ['endTime'],
    });

export const createDoctorSchema = z
    .object({
        userId: userIdSchema,
        specialty: z.string().trim().min(2, 'Вкажіть спеціальність').max(120),
        appointmentDuration: z.number().int().min(5, 'Тривалість прийому має бути не менше 5 хв').max(120, 'Тривалість прийому завелика'),
        cabinet: z.string().trim().min(1, 'Вкажіть кабінет').max(30),
        floor: z.string().trim().min(1, 'Вкажіть поверх').max(10),
        schedule: z.array(workingDaySchema).default([]),
        isActive: z.boolean().default(true),
    })
    .superRefine((data, ctx) => {
        const seenDays = new Set<number>();
        data.schedule.forEach((day, index) => {
            if (seenDays.has(day.dayOfWeek)) {
                ctx.addIssue({
                    code: 'custom',
                    message: `День тижня ${day.dayOfWeek} дублюється в розкладі`,
                    path: ['schedule', index, 'dayOfWeek'],
                });
            } else {
                seenDays.add(day.dayOfWeek);
            }

            const durationMinutes = timeToMinutes(day.endTime) - timeToMinutes(day.startTime);

            if (durationMinutes > 0 && durationMinutes < data.appointmentDuration) {
                ctx.addIssue({
                    code: 'custom',
                    message: 'Робочий день не може бути коротшим за тривалість прийому',
                    path: ['schedule', index, 'endTime'],
                });
            }
        });
    });

export type CreateDoctorBody = z.infer<typeof createDoctorSchema>;
