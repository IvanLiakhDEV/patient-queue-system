import { getMyTickets } from '../services/TicketService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';

export class TicketController {
    static getMyTickets = catchAsyncErrors(async (req, res) => {
        const patientId = req.user!._id.toString();
        const data = await getMyTickets(patientId);
        res.status(200).json({ success: true, data });
    });
}
