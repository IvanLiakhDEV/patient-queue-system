import mongoose from 'mongoose';
import { AppError } from '../utils/error.js';
import { CreateDoctorBody } from '../zodSchemas/doctorSchema.js';
import User from '../models/User.js';
import { Doctor } from '../models/Doctor.js';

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
