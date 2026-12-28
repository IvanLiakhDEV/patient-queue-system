import { NavLink, Outlet } from 'react-router';
import { ActivityIcon } from 'lucide-react';
import { NAV_ICONS } from '@/lib/constants';
import { useAuth } from '@/features/auth/hooks';
import { NAV_ITEMS } from '@/features/auth/roles';
import { cn } from '@/lib/utils';
import { UserNav } from '@/features/auth/components/UserNav';

export const AppLayout = () => {
    const { user } = useAuth();
    const role = user?.role;
    const navItems = role ? (NAV_ITEMS[role] ?? []) : [];
    const showBottomNav = navItems.length > 1;

    return (
        <div className='flex min-h-dvh flex-col bg-background text-foreground'>
            <header className='sticky top-0 z-20 flex h-14 border-b border-border bg-card sm:h-16'>
                <div className='mx-auto flex w-full max-w-7xl items-center h-full gap-6 px-4'>
                    <div className='flex gap-4  font-bold items-center cursor-default shrink-0'>
                        <ActivityIcon
                            alt='Logo'
                            className='max-w-[1em] max-h-[1em] text-[#fcb603]'
                        />
                        <p>Patient Queue</p>
                    </div>
                    <nav className='hidden items-center gap-1.5 sm:flex'>
                        {navItems.map(item => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) =>
                                    cn(
                                        'relative inline-flex min-h-11 items-center rounded-md px-3.5 py-2 text-sm font-medium transition-colors',
                                        'after:absolute after:bottom-1.5 after:left-3.5 after:right-3.5 after:h-0.5 after:rounded-full after:bg-current after:transition-transform after:duration-200 after:origin-left',
                                        isActive
                                            ? 'text-accent-foreground font-semibold after:scale-x-100'
                                            : 'text-muted-foreground  hover:text-foreground after:scale-x-0 hover:after:scale-x-100',
                                    )
                                }>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className='ml-auto max-h-min'>
                        <UserNav />
                    </div>
                </div>
            </header>

            <main className={cn('mx-auto w-full max-w-7xl flex-1 px-4 py-10', showBottomNav && 'pb-24 sm:pb-6')}>
                <Outlet />
            </main>

            {showBottomNav && (
                <nav className='fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card sm:hidden max-w-full'>
                    <div className={`x-auto grid w-full grid-cols-${navItems.length} gap-1.5 px-2 pt-2 pb-3`}>
                        {navItems.map(item => {
                            const Icon = NAV_ICONS[item.to] || null;
                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    className={({ isActive }) =>
                                        cn(
                                            'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors',
                                            isActive
                                                ? 'bg-accent text-accent-foreground font-semibold'
                                                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                        )
                                    }>
                                    {Icon && <Icon className='size-5' />}
                                    <span>{item.label}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                </nav>
            )}
        </div>
    );
};
