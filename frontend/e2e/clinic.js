import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { test as base } from '@playwright/test';
import User from '../../backend/src/models/User.ts';
import { Doctor } from '../../backend/src/models/Doctor.ts';
import { Appointment } from '../../backend/src/models/Appointment.ts';
import { Ticket } from '../../backend/src/models/Ticket.ts';
import { getClinicDateString, getDayOfWeek, zonedMinutesToUtc } from '../../backend/src/utils/dateTime.ts';

const requireBackend = createRequire(new URL('../../backend/package.json', import.meta.url));
const mongoose = requireBackend('mongoose');
const env = requireBackend('dotenv').parse(
    readFileSync(new URL('../../backend/.env', import.meta.url)),
);

export const test = base.extend({
    database: [async ({ browser: _browser }, provide) => {
        await mongoose.connect(env.DB_URI, { autoIndex: false, autoCreate: false });
        try {
            await provide(mongoose);
        } finally {
            await mongoose.disconnect();
        }
    }, { scope: 'worker' }],

    clinic: async ({ database }, provide) => {
        const password = randomUUID();
        const users = [];
        const registration = { email: randomUUID() + '@example.test', password };

        const createUser = async (role, firstName) => {
            const email = randomUUID() + '@example.test';
            const user = new User({ firstName, lastName: 'Тест', role, email, password });
            users.push(user._id);
            await user.save();
            return { email, password, id: user._id };
        };

        const doctorId = new database.Types.ObjectId();
        const cabinet = 'E2E-' + doctorId.toString();
        const zone = env.CLINIC_TIMEZONE || 'Europe/Kyiv';
        const date = getClinicDateString(new Date(), zone);

        const openBooking = async () => {
            const dayOfWeek = (getDayOfWeek(date) + 1) % 7;
            const schedule = [{ dayOfWeek, startTime: '09:00', endTime: '09:40' }];
            await Doctor.updateOne({ _id: doctorId }, { schedule });
            return '/doctors/' + doctorId;
        };

        const addTicket = async (patient, number) => {
            const startTime = zonedMinutesToUtc(date, 540 + number * 20, zone);
            const visit = new Appointment({
                doctorId,
                patientId: patient.id,
                startTime,
                endTime: new Date(startTime.getTime() + 20 * 60000),
            });
            await visit.save();
            const ticket = new Ticket({ appointmentId: visit._id, doctorId, number, date });
            await ticket.save();
        };

        try {
            const doctor = await createUser('doctor', 'Лікар');
            const patient = await createUser('patient', 'Олена');
            await Doctor.create({
                _id: doctorId,
                userId: doctor.id,
                specialty: 'Тест E2E',
                cabinet,
                floor: 'E2E',
                appointmentDuration: 20,
                schedule: [],
            });
            await provide({ doctor, patient, createUser, addTicket, registration, openBooking, cabinet });
        } finally {
            const filter = { doctorId, patientId: { $in: users } };
            const visits = await Appointment.distinct('_id', filter);
            await Ticket.deleteMany({ appointmentId: { $in: visits }, doctorId });
            await Appointment.deleteMany(filter);
            await Doctor.deleteOne({ _id: doctorId, userId: { $in: users } });
            const newDoctor = await User.findOne({ email: registration.email, role: 'doctor' });
            if (newDoctor) {
                await Doctor.deleteOne({ userId: newDoctor._id });
                await User.deleteOne({ _id: newDoctor._id });
            }
            await User.deleteOne({ email: registration.email, role: 'patient' });
            await User.deleteMany({ _id: { $in: users } });
        }
    },
});
