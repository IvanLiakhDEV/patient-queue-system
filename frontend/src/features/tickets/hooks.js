import { useQuery } from '@tanstack/react-query';
import { getMyTickets } from './api';

export const useGetMyTickets = () => {
    return useQuery({
        queryKey: ['tickets', 'my'],
        queryFn: getMyTickets,
    });
};
