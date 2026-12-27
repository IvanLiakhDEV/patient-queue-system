import { Router } from 'express';
import { QueueController } from '../controllers/QueueController.js';
import { requireRole } from '../middlewares/role.js';

export const queueRouter = Router();

queueRouter.use(requireRole('doctor'));
queueRouter.get('/', QueueController.getQueue);
queueRouter.post('/call-next', QueueController.callNext);
