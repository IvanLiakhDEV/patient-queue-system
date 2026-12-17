import type { QueryFilter } from 'mongoose';
import { Doctor } from '../models/Doctor.js';
import type { DoctorDocument } from '../models/Doctor.js';
import User from '../models/User.js';
import { DoctorIdParams, getDoctorsQuery } from '../zodSchemas/doctorSchema.js';
import { AppError } from '../utils/error.js';

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getDoctors = async ({ search, page, limit }: getDoctorsQuery, includeInactive: boolean) => {
    const filter: QueryFilter<DoctorDocument> = {};
    if (!includeInactive) filter.isActive = true;

    if (search) {
        const searchRegex = new RegExp(escapeRegex(search), 'i');
        const matchingUsers = await User.find({
            role: 'doctor',
            $or: [{ firstName: searchRegex }, { lastName: searchRegex }],
        })
            .select('_id')
            .lean();

        const userIds = matchingUsers.map(user => user._id);

        filter.$or = [{ specialty: searchRegex }, { cabinet: searchRegex }, ...(userIds.length > 0 ? [{ userId: { $in: userIds } }] : [])];
    }

    const skip = (page - 1) * limit;
    const userFields = includeInactive ? 'firstName lastName email' : 'firstName lastName';

    const [doctors, total] = await Promise.all([
        Doctor.find(filter).populate('userId', userFields).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Doctor.countDocuments(filter),
    ]);

    return {
        doctors,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};
export const getDoctorById = async (id: string, includeInactive: boolean) => {
    const filter: QueryFilter<DoctorDocument> = { _id: id };
    if (!includeInactive) filter.isActive = true;

    const userFields = includeInactive ? 'firstName lastName email' : 'firstName lastName';

    const doctor = await Doctor.findOne(filter).populate('userId', userFields).lean();

    if (!doctor) {
        throw new AppError('Лікаря не знайдено', 404);
    }

    return doctor;
};
