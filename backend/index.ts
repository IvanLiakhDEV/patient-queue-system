import 'dotenv/config';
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
app.use(async (req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    try {
        await connectToDB();
        next();
    } catch {
        res.status(503).json({ success: false, message: 'База даних тимчасово недоступна' });
    }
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
