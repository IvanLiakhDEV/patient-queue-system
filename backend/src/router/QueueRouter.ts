import { validateRequest } from '../middlewares/validateRequest.js';
import { ticketParamsSchema } from '../zodSchemas/queueSchema.js';
import { Router } from 'express';
import { QueueController } from '../controllers/QueueController.js';
import { requireRole } from '../middlewares/role.js';

export const queueRouter = Router();

queueRouter.use(requireRole('doctor'));
queueRouter.get('/', QueueController.getQueue);
queueRouter.post('/call-next', QueueController.callNext);

const validateTicket = validateRequest(ticketParamsSchema, 'params');
queueRouter.patch('/:ticketId/complete', validateTicket, QueueController.finish('completed'));
queueRouter.patch('/:ticketId/no-show', validateTicket, QueueController.finish('no_show'));
