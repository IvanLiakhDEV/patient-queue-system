import queryClient from '@/lib/queryClient';
export const clearSession = () => {
    queryClient.setQueryData(['auth', 'me'], null);
    queryClient.removeQueries({ predicate: q => q.queryKey[0] !== 'auth' });
};
