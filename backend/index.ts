import express from 'express';
import dotenv from 'dotenv';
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
dotenv.config();
const PORT = process.env.PORT;
const app = express();

app.use(express.json());
app.use(
    cors({
        origin: ['http://localhost:5173'],
        credentials: true,
    }),
);
app.use(cookieParser());

app.use('/user', userRouter);
app.use('/admin', adminRouter);
app.use('/doctor', doctorRouter);
app.use('/appointments', appointmentRouter);
app.use('/tickets', ticketRouter);

connectToDB().then(() => {
    startDailyTicketsJob();
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
});

app.use(errorMiddleware);
