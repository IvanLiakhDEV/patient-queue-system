import { cancelAppointment, createAppointment, getMyAppointments } from '../services/AppointmentService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import {
    AppointmentIdParams,
    CreateAppointmentBody,
    GetMyAppointmentsQuery,
} from '../zodSchemas/appointmentSchema.js';

export class AppointmentController {
    static createAppointment = catchAsyncErrors(async (req, res) => {
        const patientId = req.user!._id.toString();
        const { doctorId, startTime } = req.body as CreateAppointmentBody;
        const data = await createAppointment(patientId, doctorId, startTime);
        res.status(201).json({ success: true, data });
    });

    static getMyAppointments = catchAsyncErrors(async (req, res) => {
        const patientId = req.user!._id.toString();
        const query = res.locals.query as GetMyAppointmentsQuery;
        const data = await getMyAppointments(patientId, query);
        res.status(200).json({ success: true, data });
    });

    static cancelAppointment = catchAsyncErrors(async (req, res) => {
        const patientId = req.user!._id.toString();
        const { id } = res.locals.params as AppointmentIdParams;
        const data = await cancelAppointment(id, patientId);
        res.status(200).json({ success: true, data });
    });
}
