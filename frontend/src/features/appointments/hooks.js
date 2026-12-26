import { useMutation } from '@tanstack/react-query';
import queryClient from '@/lib/queryClient';
import { createAppointment } from './api';

export const useCreateAppointment = () => {
    return useMutation({
        mutationFn: createAppointment,
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['doctor-slots', variables.doctorId] });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
        },
    });
};
