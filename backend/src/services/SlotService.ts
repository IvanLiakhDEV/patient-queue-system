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

export interface GenerateSlotsParams {
    date: string;
    schedule: readonly WorkingDay[];
    appointmentDuration: number;
    bookedStartTimes?: readonly Date[];
    now?: Date;
    timeZone?: string;
}


export const generateSlotsForDay = ({
    date,
    schedule,
    appointmentDuration,
    bookedStartTimes = [],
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
    const bookedTimestamps = new Set(bookedStartTimes.map(d => d.getTime()));
    const durationMs = appointmentDuration * 60_000;
    const nowMs = now.getTime();

    const slots: TimeSlot[] = [];

    for (let current = workStartMinutes; current + appointmentDuration <= workEndMinutes; current += appointmentDuration) {
        const slotStart = zonedMinutesToUtc(date, current, timeZone);

        if (slotStart.getTime() <= nowMs) {
            continue;
        }

        if (bookedTimestamps.has(slotStart.getTime())) {
            continue;
        }

        const slotEnd = new Date(slotStart.getTime() + durationMs);
        slots.push({
            startTime: slotStart.toISOString(),
            endTime: slotEnd.toISOString(),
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
        startTime: { $gte: dayStartUtc, $lt: dayEndUtc },
    })
        .select('startTime')
        .lean();

    return generateSlotsForDay({
        date,
        schedule: doctor.schedule,
        appointmentDuration: doctor.appointmentDuration,
        bookedStartTimes: bookedAppointments.map(appointment => appointment.startTime),
        now,
        timeZone: CLINIC_TIMEZONE,
    });
};
