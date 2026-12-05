import { Request, Response, NextFunction } from 'express';
import { Role } from '../models/User.js';

export const requireRole = (...allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!allowedRoles.includes(req.user!.role)) {
            res.status(403).json({ message: 'Доступ заборонено: недостатньо прав' });
            return;
        }
    };
};
