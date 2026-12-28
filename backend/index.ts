import 'dotenv/config';
import type {} from './src/types/express.js';
import express from 'express';
import { connectToDB } from './db/connect.js';
import userRouter from './src/router/UserRouter.js';
import { errorMiddleware } from './src/middlewares/error.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import adminRouter from './src/router/AdminRouter.js';
import { appointmentRouter } from './src/router/AppointmentRouter.js';
import { doctorRouter } from './src/router/DoctorRouter.js';
import { ticketRouter } from './src/router/TicketRouter.js';
import { startDailyTicketsJob } from './src/jobs/dailyTicketsJob.js';
import { generateDailyTickets } from './src/services/TicketService.js';

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use(
    cors({
        origin: process.env.VERCEL ? false : 'http://localhost:5173',
        credentials: true,
    }),
);
app.use(cookieParser());
app.get('/cron/daily-tickets', (req, res, next) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.get('Authorization') !== `Bearer ${secret}`) {
        res.sendStatus(401);
        return;
    }
    next();
});

app.use(async (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    try {
        await connectToDB();
        next();
    } catch {
        res.status(503).json({ success: false, message: 'База даних тимчасово недоступна' });
    }
});

app.get('/cron/daily-tickets', async (req, res) => {
    const data = await generateDailyTickets();
    res.json({ success: true, data });
});

app.use('/user', userRouter);
app.use('/admin', adminRouter);
app.use('/doctor', doctorRouter);
app.use('/appointments', appointmentRouter);
app.use('/tickets', ticketRouter);

app.use(errorMiddleware);

if (!process.env.VERCEL) {
    connectToDB().then(() => {
        startDailyTicketsJob();
        app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
    }).catch(() => {
        console.error('Database connection failed');
        process.exit(1);
    });
}

export default app;
