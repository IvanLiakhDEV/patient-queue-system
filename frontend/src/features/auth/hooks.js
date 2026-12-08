import { useMutation, useQuery } from '@tanstack/react-query';
import { getMe, login, logout, register } from './api';
import queryClient from '@/lib/queryClient';
import { clearSession } from './session';

export const useLogin = () =>
    useMutation({
        mutationFn: login,
        onSuccess: user => queryClient.setQueryData(['auth', 'me'], user.data),
    });
export const useRegister = () =>
    useMutation({
        mutationFn: register,
    });
export const useLogout = () =>
    useMutation({
        mutationFn: logout,
        onSuccess: clearSession,
    });
export const useAuth = () => {
    const {
        data: user,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['auth', 'me'],
        queryFn: getMe,
        staleTime: 1000 * 60 * 5,
        retry: false,
    });

    return {
        user: user ?? null,
        isAuthenticated: !!user,
        isLoading,
        isError,
    };
};
