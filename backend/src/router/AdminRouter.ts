import { Router } from 'express';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { requireRole } from '../middlewares/role.js';
import { AdminController } from '../controllers/AdminController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createDoctorSchema, doctorIdParamsSchema, updateDoctorSchema } from '../zodSchemas/doctorSchema.js';
import { generateTicketsSchema } from '../zodSchemas/ticketSchema.js';

const adminRouter = Router();

adminRouter.use(verifyJWT, requireRole('admin'));

adminRouter.post('/doctors', validateRequest(createDoctorSchema, 'body'), AdminController.createDoctor);
adminRouter.delete('/doctors/:id', validateRequest(doctorIdParamsSchema, 'params'), AdminController.deleteDoctor);
adminRouter.patch(
    '/doctors/:id',
    validateRequest(doctorIdParamsSchema, 'params'),
    validateRequest(updateDoctorSchema, 'body'),
    AdminController.updateDoctor,
);
adminRouter.post('/tickets/generate', validateRequest(generateTicketsSchema, 'body'), AdminController.generateDailyTickets);

export default adminRouter;
