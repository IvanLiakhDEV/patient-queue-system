import { createDoctor, getDoctors } from './api';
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
