import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController.js';
import { requireRole } from '../middlewares/role.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { appointmentIdParamsSchema, createAppointmentSchema, getMyAppointmentsQuerySchema } from '../zodSchemas/appointmentSchema.js';

export const appointmentRouter = Router();

appointmentRouter.use(verifyJWT, requireRole('patient'));

appointmentRouter.post('/', validateRequest(createAppointmentSchema, 'body'), AppointmentController.createAppointment);
appointmentRouter.get('/my', validateRequest(getMyAppointmentsQuerySchema, 'query'), AppointmentController.getMyAppointments);
appointmentRouter.patch('/:id/cancel', validateRequest(appointmentIdParamsSchema, 'params'), AppointmentController.cancelAppointment);
