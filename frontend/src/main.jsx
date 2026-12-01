import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { router } from './router/router.jsx';

import './style/app.css';
import queryClient from './lib/queryClient.js';
const root = document.getElementById('root');

ReactDOM.createRoot(root).render(
    <QueryClientProvider client={queryClient}>
        <RouterProvider router={router}></RouterProvider>
    </QueryClientProvider>,
);
