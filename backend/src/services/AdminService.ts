import mongoose from 'mongoose';
import { Appointment } from '../models/Appointment.js';
import User from '../models/User.js';
import { Doctor } from '../models/Doctor.js';
import { AppError } from '../utils/error.js';
import { CreateDoctorBody, UpdateDoctorBody } from '../zodSchemas/doctorSchema.js';
import { timeToMinutes } from '../utils/timeToMinutes.js';
export const addDoctor = async (data: CreateDoctorBody) => {
    const { firstName, lastName, email, password, ...profile } = data;
    return mongoose.connection.transaction(async session => {
        if (await User.exists({ email }).session(session)) {
            throw new AppError('Користувач з таким email вже існує', 409);
        }
        const [user] = await User.create([{ firstName, lastName, email, password, role: 'doctor' }], { session: session });
        const [doctor] = await Doctor.create([{ ...profile, userId: user._id }], { session: session });
        return { user, doctor };
    });
};
export const updateDoctor = async (id: string, data: UpdateDoctorBody) => {
    const { firstName, lastName, ...doctorFields } = data;

    return mongoose.connection.transaction(async session => {
        const doctor = await Doctor.findById(id).session(session);
        if (!doctor) {
            throw new AppError('Лікаря не знайдено', 404);
        }

        const user = await User.findById(doctor.userId).session(session);
        if (!user) {
            throw new AppError('Користувача з таким id не знайдено', 404);
        }

        const userUpdates: { firstName?: string; lastName?: string } = {};
        if (firstName !== undefined) userUpdates.firstName = firstName;
        if (lastName !== undefined) userUpdates.lastName = lastName;

        if (Object.keys(userUpdates).length > 0) {
            user.set(userUpdates);
            await user.save({ session });
        }

        const nextDuration = doctorFields.appointmentDuration ?? doctor.appointmentDuration;
        const nextSchedule = doctorFields.schedule ?? doctor.schedule;

        for (const day of nextSchedule) {
            const workMinutes = timeToMinutes(day.endTime) - timeToMinutes(day.startTime);
            if (workMinutes < nextDuration) {
                throw new AppError('Робочий день не може бути коротшим за тривалість прийому', 400);
            }
        }

        if (doctor.isActive && doctorFields.isActive === false) {
            const hasUpcomingAppointments = await Appointment.exists({
                doctorId: doctor._id,
                status: 'booked',
                startTime: { $gte: new Date() },
            }).session(session);

            if (hasUpcomingAppointments) {
                throw new AppError(
                    'Неможливо деактивувати лікаря з активними майбутніми записами',
                    409,
                );
            }
        }

        if (Object.keys(doctorFields).length > 0) {
            doctor.set(doctorFields);
            await doctor.save({ session });
        }

        await doctor.populate('userId', 'firstName lastName email');
        return doctor;
    });
};
