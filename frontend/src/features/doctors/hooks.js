import { getDoctors } from './api';
import { useQuery } from '@tanstack/react-query';

export const useGetDoctors = ({ search = '', page, limit }) => {
    return useQuery({
        queryKey: ['doctors', { search, page, limit }],
        queryFn: () => getDoctors({ search, page, limit }),
        placeholderData: prev => prev,
    });
};
