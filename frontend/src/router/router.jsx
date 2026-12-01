import { createBrowserRouter } from 'react-router';
import { HomePage } from '../pages/home/HomePage.jsx';
import { AuthPage } from '../pages/auth/AuthPage.jsx';
export const router = createBrowserRouter([
    {
        path: '/',
        element: <HomePage />,
    },
    {
        path: '/auth',
        element: <AuthPage />,
    },
]);
