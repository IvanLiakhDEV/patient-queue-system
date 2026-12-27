import { queueRouter } from './QueueRouter.js';
import { Router } from 'express';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { DoctorController } from '../controllers/DoctorController.js';
import { doctorIdParamsSchema, getDoctorsQuerySchema } from '../zodSchemas/doctorSchema.js';
import { getDoctorSlotsQuerySchema } from '../zodSchemas/appointmentSchema.js';

export const doctorRouter = Router();

doctorRouter.use(verifyJWT);
doctorRouter.use('/queue', queueRouter);

doctorRouter.get('/', validateRequest(getDoctorsQuerySchema, 'query'), DoctorController.getDoctors);
doctorRouter.get(
    '/:id/slots',
    validateRequest(doctorIdParamsSchema, 'params'),
    validateRequest(getDoctorSlotsQuerySchema, 'query'),
    DoctorController.getDoctorSlots,
);
doctorRouter.get('/:id', validateRequest(doctorIdParamsSchema, 'params'), DoctorController.getDoctorById);
