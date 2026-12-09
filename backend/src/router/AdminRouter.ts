import { Router } from 'express';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { requireRole } from '../middlewares/role.js';
import { AdminController } from '../controllers/AdminController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createDoctorSchema } from '../zodSchemas/doctorSchema.js';

const adminRouter = Router();

adminRouter.use(verifyJWT, requireRole('admin'));

adminRouter.post('/doctors', validateRequest(createDoctorSchema, 'body'), AdminController.createDoctor);

export default adminRouter;
