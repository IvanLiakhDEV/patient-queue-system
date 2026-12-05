import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
            retry: 1,
        },
    },
});
window.__TANSTACK_QUERY_CLIENT__ = queryClient;
export default queryClient;
