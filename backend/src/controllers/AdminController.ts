import { addDoctor, deleteDoctor, updateDoctor } from '../services/AdminService.js';
import { generateDailyTickets } from '../services/TicketService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';
import { DoctorIdParams } from '../zodSchemas/doctorSchema.js';
import { GenerateTicketsBody } from '../zodSchemas/ticketSchema.js';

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
    static deleteDoctor = catchAsyncErrors(async (req, res) => {
        const { id } = res.locals.params as DoctorIdParams;
        await deleteDoctor(id);
        res.status(204).end();
    });
    static generateDailyTickets = catchAsyncErrors(async (req, res) => {
        const { date } = (req.body ?? {}) as GenerateTicketsBody;
        const data = await generateDailyTickets(date);
        res.status(200).json({ success: true, data, message: 'Талони згенеровано' });
    });
}
