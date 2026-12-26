import { useMutation, useQuery } from '@tanstack/react-query';
import queryClient from '@/lib/queryClient';
import { cancelAppointment, createAppointment, getMyAppointments } from './api';

export const useGetMyAppointments = ({ filter = 'upcoming', page = 1, limit = 20 }) => {
    return useQuery({
        queryKey: ['appointments', 'my', { filter, page, limit }],
        queryFn: () => getMyAppointments({ filter, page, limit }),
        placeholderData: prev => prev,
    });
};

export const useCreateAppointment = () => {
    return useMutation({
        mutationFn: createAppointment,
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['doctor-slots', variables.doctorId] });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};

export const useCancelAppointment = () => {
    return useMutation({
        mutationFn: cancelAppointment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['doctor-slots'] });
        },
    });
};
