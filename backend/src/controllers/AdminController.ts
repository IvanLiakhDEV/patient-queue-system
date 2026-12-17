import { addDoctor, getDoctors } from '../services/AdminService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { AppError } from '../utils/error.js';

export class AdminController {
    static createDoctor = catchAsyncErrors(async (req, res) => {
        const result = await addDoctor(req.body);
        res.status(201).json({ data: result, message: 'Лікаря створено' });
    });
}
