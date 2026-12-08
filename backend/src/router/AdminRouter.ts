import { Router } from 'express';
import { verifyJWT } from '../middlewares/verifyJWT.js';
import { requireRole } from '../middlewares/role.js';

const adminRouter = Router();

adminRouter.use(verifyJWT, requireRole('admin'));

adminRouter.get('/', async (req, res) => {
    return res.status(200).json({ message: 'admin route' });
});

export default adminRouter;
