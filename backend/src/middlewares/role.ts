import { Request, Response, NextFunction } from 'express';
import { Role } from '../models/User.js';
import { AppError } from '../utils/error.js';

export const requireRole = (...allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) throw new AppError('Спочатку авторизуйтеся', 401);
        if (!allowedRoles.includes(req.user.role)) {
            throw new AppError('Доступ заборонено: недостатньо прав', 403);
        }
        next();
    };
};
