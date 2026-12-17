import { addDoctor, updateDoctor } from '../services/AdminService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { DoctorIdParams, UpdateDoctorBody } from '../zodSchemas/doctorSchema.js';

export class AdminController {
    static createDoctor = catchAsyncErrors(async (req, res) => {
        const result = await addDoctor(req.body);
        res.status(201).json({ data: result, message: 'Лікаря створено' });
    });
    static updateDoctor = catchAsyncErrors(async (req, res) => {
        const { id } = res.locals.params as DoctorIdParams;
        const doctor = await updateDoctor(id, req.body);
        res.status(200).json({ data: doctor });
    });
}
