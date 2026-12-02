import jwt from 'jsonwebtoken';
import { NextFunction, Request, Response } from 'express';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { AppError } from '../utils/error.js';
import { verifyAccessToken } from '../services/TokenService.js';
import { getUser } from '../services/UserService.js';

export const verifyJWT = catchAsyncErrors(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.accessToken;
    if (!token) throw new AppError('Спочатку авторизуйтеся', 401);
    const decoded = verifyAccessToken(token);
    const user = await getUser(decoded.id);
    req.user = user;
    next();
});
