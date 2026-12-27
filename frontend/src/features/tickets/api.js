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

const queueRequest = async (method, path, fallback) => {
    try {
        const response = await api.request({ method, url: '/doctor/queue' + path });
        return response.data.data;
    } catch (err) {
        throw new Error(err.response?.data?.message || fallback, { cause: err });
    }
};

export const getDoctorQueue = () => queueRequest('get', '', 'Не вдалося завантажити чергу');

export const callNextPatient = () => queueRequest('post', '/call-next', 'Не вдалося викликати пацієнта');

export const completeVisit = ticketId =>
    queueRequest('patch', `/${ticketId}/complete`, 'Не вдалося завершити прийом');

export const markNoShow = ticketId =>
    queueRequest('patch', `/${ticketId}/no-show`, 'Не вдалося позначити неявку');
