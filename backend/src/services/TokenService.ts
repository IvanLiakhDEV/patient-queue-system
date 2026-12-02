import jwt, { JwtPayload } from 'jsonwebtoken';
import { Types } from 'mongoose';
import { AppError } from '../utils/error.js';

interface TokenPayload extends JwtPayload {
    id: string;
}

export const getAccessToken = (userId: Types.ObjectId | string) => {
    if (!process.env.ACCESS_TOKEN_SECRET) {
        throw new Error('ACCESS_TOKEN_SECRET is not defined in environment variables');
    }
    return jwt.sign({ id: userId.toString() }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
};

export const getRefreshToken = (userId: Types.ObjectId | string) => {
    if (!process.env.REFRESH_TOKEN_SECRET) {
        throw new Error('REFRESH_TOKEN_SECRET is not defined in environment variables');
    }
    return jwt.sign({ id: userId.toString() }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '30d' });
};

export const verifyAccessToken = (token: string): TokenPayload => {
    if (!process.env.ACCESS_TOKEN_SECRET) {
        throw new Error('ACCESS_TOKEN_SECRET is not defined in environment variables');
    }
    try {
        return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET) as TokenPayload;
    } catch {
        throw new AppError('Невалідний або прострочений токен доступу', 401);
    }
};

export const verifyRefreshToken = (token: string): TokenPayload => {
    if (!process.env.REFRESH_TOKEN_SECRET) {
        throw new Error('REFRESH_TOKEN_SECRET is not defined in environment variables');
    }
    try {
        return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET) as TokenPayload;
    } catch {
        throw new AppError('Невалідний або прострочений refresh токен', 401);
    }
};
