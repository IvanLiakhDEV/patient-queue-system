import { createAppointment } from '../services/AppointmentService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { CreateAppointmentBody } from '../zodSchemas/appointmentSchema.js';

export class AppointmentController {
    static createAppointment = catchAsyncErrors(async (req, res) => {
        const patientId = req.user!._id.toString();
        const { doctorId, startTime } = req.body as CreateAppointmentBody;
        const data = await createAppointment(patientId, doctorId, startTime);
        res.status(201).json({ success: true, data });
    });
}
