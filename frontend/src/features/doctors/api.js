import { api } from '@/lib/api';

export const getDoctors = async ({ search, page, limit }) => {
    try {
        const response = await api.get(`/doctor`, {
            params: { search, page, limit },
        });
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Сталася помилка під час отримання даних про лікарів';
        throw new Error(message);
    }
};

export const getDoctorById = async id => {
    try {
        const response = await api.get(`/doctor/${id}`);
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося завантажити дані лікаря';
        throw new Error(message);
    }
};

export const getDoctorSlots = async ({ doctorId, date }) => {
    try {
        const response = await api.get(`/doctor/${doctorId}/slots`, {
            params: { date },
        });
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Не вдалося завантажити вільні слоти';
        throw new Error(message);
    }
};

export const createDoctor = async data => {
    try {
        const response = await api.post(`/admin/doctors`, data);
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Сталася помилка під час створення лікаря';
        throw new Error(message);
    }
};

export const deleteDoctor = async id => {
    try {
        await api.delete(`/admin/doctors/${id}`);
    } catch (err) {
        throw new Error(err.response?.data?.message || 'Не вдалося видалити лікаря');
    }
};

export const updateDoctor = async ({ id, data }) => {
    try {
        const response = await api.patch(`/admin/doctors/${id}`, data);
        return response.data.data;
    } catch (err) {
        const message = err.response?.data?.message || err.response?.data?.error || 'Сталася помилка під час оновлення даних лікаря';
        throw new Error(message);
    }
};
