import React from 'react';
import { useAuth, useLogout } from '@/features/auth/hooks';
import { Button } from '@/components/ui/button';
export const HomePage = () => {
    const { user, isAuthenticated, isLoading, isError } = useAuth();
    const { mutate: handleLogout, isPending } = useLogout();
    const onLogout = () => {
        handleLogout();
    };
    return (
        <div>
            {isAuthenticated.toString()}
            <Button
                variant='destructive'
                onClick={onLogout}>
                {isPending ? 'Вихід...' : 'Вийти з аккаунта'}
            </Button>
        </div>
    );
};
