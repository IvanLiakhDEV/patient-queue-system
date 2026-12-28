import mongoose from 'mongoose';
import { initAdmin } from '../src/utils/initAdmin.js';

let connection: Promise<void> | undefined;

const openConnection = async () => {
    if (!process.env.DB_URI) throw new Error('DB_URI is not defined');
    await mongoose.connect(process.env.DB_URI, { maxPoolSize: 5 });
    await initAdmin();
};

export const connectToDB = () => {
    connection ??= openConnection().catch(error => {
        connection = undefined;
        throw error;
    });
    return connection;
};
