import { Router } from 'express';
import { TicketController } from '../controllers/TicketController.js';
import { requireRole } from '../middlewares/role.js';
import { verifyJWT } from '../middlewares/verifyJWT.js';

export const ticketRouter = Router();

ticketRouter.use(verifyJWT, requireRole('patient'));

ticketRouter.get('/my', TicketController.getMyTickets);
