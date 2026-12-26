import { api } from '@/lib/api';

export const createAppointment = async ({ doctorId, startTime }) => {
    try {
        const response = await api.post('/appointments', { doctorId, startTime });
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося створити запис';
        const error = new Error(message);
        error.status = err.response?.status;
        throw error;
    }
};
