import mongoose from 'mongoose';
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
    const doctor = await Doctor.findById(id);
    if (!doctor) {
        throw new AppError('Лікаря не знайдено', 404);
    }

    const nextDuration = data.appointmentDuration ?? doctor.appointmentDuration;
    const nextSchedule = data.schedule ?? doctor.schedule;

    for (const day of nextSchedule) {
        const workMinutes = timeToMinutes(day.endTime) - timeToMinutes(day.startTime);
        if (workMinutes < nextDuration) {
            throw new AppError('Робочий день не може бути коротшим за тривалість прийому', 400);
        }
    }

    doctor.set(data);
    await doctor.save();

    return doctor.populate('userId', 'firstName lastName email');
};
