import { api } from '@/lib/api';

export const login = async credentials => {
    try {
        const response = await api.post('/user/login', credentials);
        return response.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Сталася помилка під час входу';
        throw new Error(message);
    }
};
export const register = async data => {
    try {
        const response = await api.post('user/register', data);
        return response.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Сталася помилка під час реєстрації';
        throw new Error(message);
    }
};
