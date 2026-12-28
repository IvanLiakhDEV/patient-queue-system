import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { callNextPatient, completeVisit, getDoctorQueue, getMyTickets, markNoShow } from './api';

export const useGetMyTickets = () => {
    return useQuery({
        queryKey: ['tickets', 'my'],
        queryFn: getMyTickets,
        refetchInterval: 30 * 1000,
        staleTime: 0,
    });
};

const queueKey = ['tickets', 'doctorQueue'];

export const useGetDoctorQueue = () =>
    useQuery({
        queryKey: queueKey,
        queryFn: getDoctorQueue,
        refetchInterval: 30 * 1000,
        staleTime: 0,
    });

const useQueueMutation = mutationFn => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        onSettled: () => queryClient.invalidateQueries({ queryKey: queueKey }),
    });
};

export const useCallNextPatient = () => useQueueMutation(callNextPatient);
export const useCompleteVisit = () => useQueueMutation(completeVisit);
export const useMarkNoShow = () => useQueueMutation(markNoShow);
