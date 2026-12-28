import React from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { User } from 'lucide-react';
import { useLogout } from '../hooks';
import { Button } from '@/components/ui/button';
export const UserNav = () => {
    const { mutate, isPending } = useLogout();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant='ghost'
                        aria-label='Відкрити меню профілю'
                        className='size-11'>
                        <User className='size-6' />
                    </Button>
                }
            />
            <DropdownMenuContent align='end'>
                <DropdownMenuItem
                    onClick={() => {
                        mutate();
                    }}
                    className='text-destructive'
                    disabled={isPending}>
                    Вийти з акаунта
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
