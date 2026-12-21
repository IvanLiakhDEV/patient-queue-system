import queryClient from '@/lib/queryClient';
import { createDoctor, getDoctors, updateDoctor } from './api';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useGetDoctors = ({ search = '', page, limit }) => {
    return useQuery({
        queryKey: ['doctors', { search, page, limit }],
        queryFn: () => getDoctors({ search, page, limit }),
        placeholderData: prev => prev,
    });
};
export const useCreateDoctor = () =>
    useMutation({
        mutationFn: createDoctor,
    });
export const useUpdateDoctor = () => {
    return useMutation({
        mutationFn: ({ id, data }) => updateDoctor({ id, data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
        },
    });
};
