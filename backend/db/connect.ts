import mongoose from 'mongoose';
import { initAdmin } from '../src/utils/initAdmin.js';

export const connectToDB = async () => {
    try {
        if (!process.env.DB_URI) throw new Error('DB_URI is not defined in environment variables');
        mongoose.connection.on('connected', () => console.log('DB is connected'));
        mongoose.connection.on('error', error => console.log(`Something went wrong: err: ${error}`));
        await mongoose.connect(process.env.DB_URI);
        await initAdmin();
    } catch (error) {
        console.error(`Something went wrong with DB connection: ${error}`);
    }
};
