import { CLINIC_TIMEZONE } from '../config/clinic.js';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export const minutesToHHmm = (totalMinutes: number): string => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${pad2(hours)}:${pad2(minutes)}`;
};

export const getDayOfWeek = (dateStr: string): number => {
    return new Date(`${dateStr}T12:00:00.000Z`).getUTCDay();
};

const getFormatter = (timeZone: string) =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    });

export const zonedMinutesToUtc = (dateStr: string, minutesFromMidnight: number, timeZone: string = CLINIC_TIMEZONE): Date => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const hours = Math.floor(minutesFromMidnight / 60);
    const minutes = minutesFromMidnight % 60;

    const targetUtcGuess = Date.UTC(year, month - 1, day, hours, minutes, 0, 0);
    const parts = getFormatter(timeZone).formatToParts(new Date(targetUtcGuess));
    const map = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));

    const zonedAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute, map.second, 0);
    const offsetMs = zonedAsUtc - targetUtcGuess;

    return new Date(targetUtcGuess - offsetMs);
};

/** Повертає дату YYYY-MM-DD у часовому поясі клініки для переданого Date */
export const getClinicDateString = (date: Date, timeZone: string = CLINIC_TIMEZONE): string => {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
};

export const getClinicDayRangeUtc = (dateStr: string, timeZone: string = CLINIC_TIMEZONE) => {
    const dayStartUtc = zonedMinutesToUtc(dateStr, 0, timeZone);

    const [year, month, day] = dateStr.split('-').map(Number);
    const nextDate = new Date(Date.UTC(year, month - 1, day + 1));
    const nextDateStr = `${nextDate.getUTCFullYear()}-${pad2(nextDate.getUTCMonth() + 1)}-${pad2(nextDate.getUTCDate())}`;
    const dayEndUtc = zonedMinutesToUtc(nextDateStr, 0, timeZone);

    return { dayStartUtc, dayEndUtc };
};
