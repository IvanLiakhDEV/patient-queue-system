import React from 'react';
import { useAuth } from '@/features/auth/hooks';
export const HomePage = () => {
    const { user, isAuthenticated, isLoading, isError } = useAuth();
    return <div>{isLoading ? 'Завантаження' : user && user.firstName}</div>;
};
