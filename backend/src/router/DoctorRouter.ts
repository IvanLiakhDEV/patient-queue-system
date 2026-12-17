import { Router } from 'express';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { DoctorController } from '../controllers/DoctorController.js';
import { doctorIdParamsSchema, getDoctorsQuerySchema } from '../zodSchemas/doctorSchema.js';

export const doctorRouter = Router();

doctorRouter.use(verifyJWT);

doctorRouter.get('/', validateRequest(getDoctorsQuerySchema, 'query'), DoctorController.getDoctors);
doctorRouter.get('/:id', validateRequest(doctorIdParamsSchema, 'params'), DoctorController.getDoctorById);
