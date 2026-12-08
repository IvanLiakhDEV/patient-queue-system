import { FullPageSpinner } from '@/components/ui/fullPageSpinner';
import { useAuth } from '@/features/auth/hooks';
import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router';

export const ProtectedRoute = () => {
    const { user, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return <FullPageSpinner />;
    }

    if (!user) {
        return (
            <Navigate
                to='/auth'
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
};
