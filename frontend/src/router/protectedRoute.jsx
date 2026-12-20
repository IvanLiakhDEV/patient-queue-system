import { FullPageSpinner } from '@/components/ui/fullPageSpinner';
import { useAuth } from '@/features/auth/hooks';
import { getHomePath } from '@/features/auth/roles';
import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router';

export const ProtectedRoute = ({ roles }) => {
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
    if (roles && !roles.includes(user.role)) {
        return (
            <Navigate
                to={getHomePath(user.role)}
                replace
            />
        );
    }

    return <Outlet />;
};
