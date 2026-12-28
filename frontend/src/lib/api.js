import axios from 'axios';
import { clearSession } from '@/features/auth/session';
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    withCredentials: true,
});

let refreshing = null;
const SKIP = ['/user/login', '/user/register', '/user/refresh'];

api.interceptors.response.use(undefined, async error => {
    const { config, response } = error;
    if (response?.status !== 401 || config._retry || SKIP.includes(config.url)) throw error;
    config._retry = true;
    refreshing ??= api.post('/user/refresh').finally(() => (refreshing = null));
    try {
        await refreshing;
    } catch (refreshingError) {
        clearSession();
    }
    return api(config);
});
