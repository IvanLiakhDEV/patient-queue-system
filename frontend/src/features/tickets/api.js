import { api } from '@/lib/api';

export const getMyTickets = async () => {
    try {
        const response = await api.get('/tickets/my');
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося завантажити ваші талони';
        throw new Error(message);
    }
};
