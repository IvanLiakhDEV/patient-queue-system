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

export const getMyAppointments = async ({ filter = 'upcoming', page = 1, limit = 20 }) => {
    try {
        const response = await api.get('/appointments/my', {
            params: { filter, page, limit },
        });
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося завантажити ваші записи';
        throw new Error(message);
    }
};

export const cancelAppointment = async id => {
    try {
        const response = await api.patch(`/appointments/${id}/cancel`);
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося скасувати запис';
        throw new Error(message);
    }
};
