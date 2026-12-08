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
export const getMe = async () => {
    try {
        const response = await api.get('user/me');
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Під час отримання даних відбулась помилка';
        throw new Error(message);
    }
};
export const logout = async () => {
    try {
        const response = await api.post('user/logout');
        return response.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Під час виходу з аккаунта сталася помилка';
        throw new Error(message);
    }
};
