import { useMutation } from '@tanstack/react-query';
import { login, register } from './api';
import queryClient from '@/lib/queryClient';

export const useLogin = () =>
    useMutation({
        mutationFn: login,
        onSuccess: user => queryClient.setQueryData(['auth', 'me'], user.data),
    });
export const useRegister = () =>
    useMutation({
        mutationFn: register,
    });
