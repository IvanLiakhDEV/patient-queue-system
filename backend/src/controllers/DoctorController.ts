import { getDoctorById, getDoctors } from '../services/DoctorService.js';
import { getAvailableSlots } from '../services/SlotService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { GetDoctorSlotsQuery } from '../zodSchemas/appointmentSchema.js';
import { DoctorIdParams, getDoctorsQuery } from '../zodSchemas/doctorSchema.js';

export class DoctorController {
    static getDoctors = catchAsyncErrors(async (req, res) => {
        const query = res.locals.query as getDoctorsQuery;
        const data = await getDoctors(query, req.user?.role == 'admin');
        res.status(200).json({ data });
    });
    static getDoctorById = catchAsyncErrors(async (req, res) => {
        const { id } = res.locals.params as DoctorIdParams;
        const data = await getDoctorById(id, req.user?.role == 'admin');
        res.status(200).json({ data });
    });
    static getDoctorSlots = catchAsyncErrors(async (req, res) => {
        const { id } = res.locals.params as DoctorIdParams;
        const { date } = res.locals.query as GetDoctorSlotsQuery;
        const data = await getAvailableSlots(id, date);
        res.status(200).json({ data });
    });
}
