import User from '../models/User.js';

export const initAdmin = async (): Promise<void> => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
            console.warn('ADMIN_EMAIL або ADMIN_PASSWORD не вказані в .env');
            return;
        }

        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            return;
        }

        await User.create({
            firstName: 'System',
            lastName: 'Admin',
            email: adminEmail,
            password: adminPassword,
            role: 'admin',
            refreshToken: null,
        });

        console.log(`Початкового адміністратора створено`);
    } catch (error) {
        console.error('Помилка під час ініціалізації адміністратора:', error);
    }
};
