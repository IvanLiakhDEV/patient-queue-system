import { Request } from 'express';
import { getUser, loginUser, registerNewUser, renewTokens } from '../services/UserService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { AppError } from '../utils/error.js';
import { sendTokens } from '../utils/tokens.js';

export class UserController {
    static register = catchAsyncErrors(async (req, res) => {
        const user = await registerNewUser(req.body);
        res.status(201).json({ success: true, user });
    });
    static login = catchAsyncErrors(async (req, res) => {
        const { user, accessToken, refreshToken } = await loginUser(req.body);
        sendTokens(res, accessToken, refreshToken);
        res.status(200).json({
            success: true,
            message: 'Авторизація успішна',
            data: user,
        });
    });
    static getMe = catchAsyncErrors(async (req, res) => {
        if (!req.user) throw new AppError('Спочатку авторизуйтеся', 401);
        res.status(200).json({ success: true, data: req.user });
    });
    static refresh = catchAsyncErrors(async (req, res) => {
        const oldRefreshToken: string = req.cookies.refreshToken;
        const { accessToken, refreshToken } = await renewTokens(oldRefreshToken);
        sendTokens(res, accessToken, refreshToken);
        res.status(200).json({ success: true });
    });
}
