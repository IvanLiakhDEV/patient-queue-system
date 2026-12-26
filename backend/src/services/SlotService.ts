import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { Appointment } from '../models/Appointment.js';
import { Doctor, type WorkingDay } from '../models/Doctor.js';
import { getClinicDayRangeUtc, getDayOfWeek, minutesToHHmm, zonedMinutesToUtc } from '../utils/dateTime.js';
import { AppError } from '../utils/error.js';
import { timeToMinutes } from '../utils/timeToMinutes.js';

export interface TimeSlot {
    startTime: string;
    endTime: string;
    time: string;
}

export interface BookedInterval {
    startTime: Date;
    endTime: Date;
}

export interface GenerateSlotsParams {
    date: string;
    schedule: readonly WorkingDay[];
    appointmentDuration: number;
    bookedIntervals?: readonly BookedInterval[];
    now?: Date;
    timeZone?: string;
}


export const generateSlotsForDay = ({
    date,
    schedule,
    appointmentDuration,
    bookedIntervals = [],
    now = new Date(),
    timeZone = CLINIC_TIMEZONE,
}: GenerateSlotsParams): TimeSlot[] => {
    const dayOfWeek = getDayOfWeek(date);
    const workingDay = schedule.find(day => day.dayOfWeek === dayOfWeek);
    if (!workingDay) {
        return [];
    }

    const workStartMinutes = timeToMinutes(workingDay.startTime);
    const workEndMinutes = timeToMinutes(workingDay.endTime);
    const bookedRanges = bookedIntervals.map(interval => ({
        start: interval.startTime.getTime(),
        end: interval.endTime.getTime(),
    }));
    const durationMs = appointmentDuration * 60_000;
    const nowMs = now.getTime();

    const slots: TimeSlot[] = [];

    for (let current = workStartMinutes; current + appointmentDuration <= workEndMinutes; current += appointmentDuration) {
        const slotStart = zonedMinutesToUtc(date, current, timeZone);
        const slotStartMs = slotStart.getTime();

        if (slotStartMs <= nowMs) {
            continue;
        }

        const slotEndMs = slotStartMs + durationMs;
        const hasOverlap = bookedRanges.some(range => slotStartMs < range.end && slotEndMs > range.start);
        if (hasOverlap) {
            continue;
        }

        slots.push({
            startTime: slotStart.toISOString(),
            endTime: new Date(slotEndMs).toISOString(),
            time: minutesToHHmm(current),
        });
    }

    return slots;
};

export const getAvailableSlots = async (doctorId: string, date: string, now: Date = new Date()): Promise<TimeSlot[]> => {
    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }).select('appointmentDuration schedule').lean();
    if (!doctor) {
        throw new AppError('Лікаря не знайдено', 404);
    }

    const { dayStartUtc, dayEndUtc } = getClinicDayRangeUtc(date, CLINIC_TIMEZONE);

    const bookedAppointments = await Appointment.find({
        doctorId,
        status: 'booked',
        startTime: { $lt: dayEndUtc },
        endTime: { $gt: dayStartUtc },
    })
        .select('startTime endTime')
        .lean();

    return generateSlotsForDay({
        date,
        schedule: doctor.schedule,
        appointmentDuration: doctor.appointmentDuration,
        bookedIntervals: bookedAppointments,
        now,
        timeZone: CLINIC_TIMEZONE,
    });
};
