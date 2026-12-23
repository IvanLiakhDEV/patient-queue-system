import { z } from 'zod';
import { DAYS_OF_WEEK } from '@/lib/constants';
const timeToMinutes = hhmm => {
    const [hours, minutes] = hhmm.split(':').map(Number);
    return hours * 60 + minutes;
};

const hhmmSchema = z
    .string()
    .trim()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Час має бути у форматі HH:mm');

export const workingDaySchema = z
    .object({
        dayOfWeek: z.coerce.number().int().min(0).max(6),
        startTime: hhmmSchema,
        endTime: hhmmSchema,
    })
    .refine(day => timeToMinutes(day.startTime) < timeToMinutes(day.endTime), {
        message: 'Час початку робочого дня має бути раніше часу завершення',
        path: ['endTime'],
    });

export const createDoctorSchema = z
    .object({
        firstName: z.string().trim().min(2, "Ім'я повинно містити щонайменше 2 символи").max(50, "Ім'я не може перевищувати 50 символів"),
        lastName: z
            .string()
            .trim()
            .min(2, 'Прізвище повинно містити щонайменше 2 символи')
            .max(50, 'Прізвище не може перевищувати 50 символів'),
        email: z
            .string()
            .trim()
            .toLowerCase()
            .pipe(z.email({ message: 'Некоректна адреса електронної пошти' })),
        password: z.string().min(8, 'Тимчасовий пароль має бути не менше 8 символів'),
        specialty: z.string().trim().min(2, 'Вкажіть спеціальність').max(50, 'Спеціальність не може перевищувати 50 символів'),
        appointmentDuration: z.coerce
            .number()
            .int('Тривалість має бути цілим числом')
            .min(5, 'Тривалість прийому має бути не менше 5 хв')
            .max(120, 'Тривалість прийому завелика'),
        cabinet: z.string().trim().min(1, 'Вкажіть кабінет').max(30, 'Назва кабінету задовга'),
        floor: z.string().trim().min(1, 'Вкажіть поверх').max(10, 'Поверх не може перевищувати 10 символів'),
        schedule: z.array(workingDaySchema).default([]),
    })
    .superRefine((data, ctx) => {
        const seenDays = new Set();

        data.schedule.forEach((day, index) => {
            if (seenDays.has(day.dayOfWeek)) {
                ctx.addIssue({
                    code: 'custom',
                    message: `День тижня ${day.dayOfWeek} дублюється в розкладі`,
                    path: ['schedule', index, 'dayOfWeek'],
                });
            }
            seenDays.add(day.dayOfWeek);

            const workMinutes = timeToMinutes(day.endTime) - timeToMinutes(day.startTime);
            if (workMinutes > 0 && workMinutes < data.appointmentDuration) {
                ctx.addIssue({
                    code: 'custom',
                    message: 'Робочий день не може бути коротшим за тривалість прийому',
                    path: ['schedule', index, 'endTime'],
                });
            }
        });
    });

export const updateDoctorSchema = z
    .object({
        firstName: z.string().trim().min(2, "Ім'я повинно містити щонайменше 2 символи").max(50, "Ім'я не може перевищувати 50 символів"),
        lastName: z
            .string()
            .trim()
            .min(2, 'Прізвище повинно містити щонайменше 2 символи')
            .max(50, 'Прізвище не може перевищувати 50 символів'),
        specialty: z.string().trim().min(2, 'Вкажіть спеціальність').max(50, 'Спеціальність не може перевищувати 50 символів'),
        appointmentDuration: z.coerce
            .number()
            .int('Тривалість має бути цілим числом')
            .min(5, 'Тривалість прийому має бути не менше 5 хв')
            .max(120, 'Тривалість прийому завелика'),
        cabinet: z.string().trim().min(1, 'Вкажіть кабінет').max(30, 'Назва кабінету задовга'),
        floor: z.string().trim().min(1, 'Вкажіть поверх').max(10, 'Поверх не може перевищувати 10 символів'),
        schedule: z.array(workingDaySchema),
        isActive: z.boolean(),
    })
    .partial()
    .superRefine((data, ctx) => {
        if (Object.keys(data).length === 0) {
            ctx.addIssue({
                code: 'custom',
                message: 'Потрібно вказати хоча б одне поле для оновлення',
            });
            return;
        }

        if (data.schedule) {
            const seenDays = new Set();
            data.schedule.forEach((day, index) => {
                if (seenDays.has(day.dayOfWeek)) {
                    ctx.addIssue({
                        code: 'custom',
                        message: `День тижня ${DAYS_OF_WEEK[day.dayOfWeek - 1].label} дублюється в розкладі`,
                        path: ['schedule', index, 'dayOfWeek'],
                    });
                }
                seenDays.add(day.dayOfWeek);
            });
        }
    });
