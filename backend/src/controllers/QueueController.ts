import * as queue from '../services/QueueService.js';
import { catchAsyncErrors } from '../utils/catchAsyncErrors.js';

export class QueueController {
    static getQueue = catchAsyncErrors(async (req, res) => {
        const data = await queue.getQueue(req.user!._id.toString());
        res.json({ success: true, data });
    });

    static callNext = catchAsyncErrors(async (req, res) => {
        const data = await queue.callNext(req.user!._id.toString());
        res.json({ success: true, data });
    });

    static finish = (status: 'completed' | 'no_show') =>
        catchAsyncErrors(async (req, res) => {
            const data = await queue.finishCurrentTicket(req.user!._id.toString(), res.locals.params.ticketId, status);
            res.json({ success: true, data });
        });
}
