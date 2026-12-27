import { createBrowserRouter, Navigate } from 'react-router';
import { DoctorQueuePage } from '@/pages/doctor/queue/DoctorQueuePage.jsx';
import { AuthPage } from '../pages/auth/AuthPage.jsx';
import { GuestRoute } from './guestRoute.jsx';
import { ProtectedRoute } from './protectedRoute.jsx';
import { getHomePath, ROLES } from '@/features/auth/roles.js';
import { AppLayout } from '@/components/layout/AppLayout.jsx';
import { Doctors } from '@/pages/admin/doctors/Doctors.jsx';
import { MyAppointmentsPage } from '@/pages/patient/appointments/MyAppointmentsPage.jsx';
import { BookAppointmentPage } from '@/pages/patient/doctors/BookAppointmentPage.jsx';
import { DoctorsPage } from '@/pages/patient/doctors/DoctorsPage.jsx';
import { MyTicketPage } from '@/pages/patient/ticket/MyTicketPage.jsx';
import { useAuth } from '@/features/auth/hooks.js';

function RoleHome() {
    const { user } = useAuth();
    return (
        <Navigate
            to={getHomePath(user.role)}
            replace
        />
    );
}

export const router = createBrowserRouter([
    {
        path: '/auth',
        element: <GuestRoute />,
        children: [{ index: true, element: <AuthPage /> }],
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    { index: true, element: <RoleHome /> },
                    {
                        element: <ProtectedRoute roles={[ROLES.PATIENT]} />,
                        children: [
                            { path: 'doctors', element: <DoctorsPage /> },
                            { path: 'doctors/:id', element: <BookAppointmentPage /> },
                            { path: 'appointments', element: <MyAppointmentsPage /> },
                            { path: 'ticket', element: <MyTicketPage /> },
                        ],
                    },
                    {
                        element: <ProtectedRoute roles={[ROLES.DOCTOR]} />,
                        children: [{ path: 'doctor/queue', element: <DoctorQueuePage /> }],
                    },
                    {
                        element: <ProtectedRoute roles={[ROLES.ADMIN]} />,
                        children: [{ path: 'admin/doctors', element: <Doctors /> }],
                    },
                ],
            },
        ],
    },
]);
