import { createBrowserRouter } from 'react-router';
import { HomePage } from '../pages/home/HomePage.jsx';
import { AuthPage } from '../pages/auth/AuthPage.jsx';
import { GuestRoute } from './guestRoute.jsx';
import { ProtectedRoute } from './protectedRoute.jsx';
export const router = createBrowserRouter([
    {
        path: '/auth',
        element: <GuestRoute />,
        children: [{ index: true, element: <AuthPage /> }],
    },
    {
        element: <ProtectedRoute />,
        children: [{ path: '/', index: true, element: <HomePage /> }],
    },
]);
