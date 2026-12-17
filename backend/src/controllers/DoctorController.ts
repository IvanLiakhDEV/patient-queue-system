import { getDoctors } from '../services/DoctorService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { getDoctorsQuery } from '../zodSchemas/doctorSchema.js';

export class DoctorController {
    static getDoctors = catchAsyncErrors(async (req, res) => {
        const query = res.locals.query as getDoctorsQuery;
        const data = await getDoctors(query, req.user?.role == 'admin');
        res.status(200).json({ data });
    });
}
