import { Types } from 'mongoose';
import type { LoginBody, RegisterBody } from './../zodSchemas/userSchema.ts';
import { AppError } from '../utils/error.js';
import User, { IUser } from '../models/User.js';
import { getAccessToken, getRefreshToken, verifyRefreshToken } from './TokenService.js';
import { sendTokens } from '../utils/tokens.js';

export const registerNewUser = async (data: RegisterBody) => {
    const checkIfExist = await User.findOne({ email: data.email });
    if (checkIfExist) {
        throw new AppError('Користувач з таким email вже існує', 409);
    }
    const newUser = await User.create(data);
    return newUser;
};
export const loginUser = async (data: LoginBody) => {
    const user = await User.findOne({ email: data.email }).select('+password');
    if (!user) throw new AppError('Користувач з таким email не існує', 404);

    const isPasswordCorrect = await user.comparePassword(data.password);
    if (!isPasswordCorrect) throw new AppError('Невірний пароль', 401);

    const accessToken = getAccessToken(user._id);
    const refreshToken = getRefreshToken(user._id);

    await User.findByIdAndUpdate(user._id, { refreshToken });

    return { user, accessToken, refreshToken };
};
export const logoutUser = async (id: Types.ObjectId) => {
    await User.findByIdAndUpdate(id, { $set: { refreshToken: null } });
};
export const getUser = async (id: Types.ObjectId | string) => {
    const user = await User.findById(id);
    if (!user) throw new AppError('Користувач не знайдений', 404);
    return user;
};

export const renewTokens = async (oldToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
    if (!oldToken) throw new AppError('Refresh токен відсутній', 401);
    const { id } = verifyRefreshToken(oldToken);
    const refreshToken = getRefreshToken(id);
    const user = await User.findOneAndUpdate({ _id: id, refreshToken: oldToken }, { refreshToken });
    if (!user) throw new AppError('Недійсний refresh токен', 401);

    return { accessToken: getAccessToken(id), refreshToken };
};
