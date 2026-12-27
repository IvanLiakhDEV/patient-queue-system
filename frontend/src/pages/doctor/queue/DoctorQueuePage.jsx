import { RefreshCw, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetDoctorQueue } from '@/features/tickets/hooks';

export const DoctorQueuePage = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetDoctorQueue();
    const { currentTicket, waitingTickets = [], finishedTickets = [] } = data ?? {};
    const empty = !currentTicket && !waitingTickets.length;
    const dateLabel = data && new Date(data.date + 'T12:00:00').toLocaleDateString('uk-UA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    return (
        <div className='space-y-6'>
            <header className='flex items-center justify-between gap-3'>
                <div className='space-y-1'>
                    <h1 className='text-2xl font-semibold text-foreground'>Моя черга</h1>
                    <p className='text-base capitalize text-muted-foreground'>{dateLabel}</p>
                </div>
                <Button
                    variant='outline'
                    className='h-11 text-base'
                    disabled={isFetching}
                    onClick={() => refetch()}>
                    <RefreshCw className={isFetching ? 'animate-spin' : ''} />
                    Оновити
                </Button>
            </header>

            {isLoading && <p className='text-base text-muted-foreground'>Завантаження черги...</p>}
            {isError && (
                <div role='alert' className='rounded-xl border border-destructive/30 bg-card p-4 text-destructive'>
                    {error.message}
                </div>
            )}
            {data && !isError && empty && (
                <div className='space-y-4 rounded-xl border border-border bg-card p-8 text-center'>
                    <div className='mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary'>
                        <Ticket className='size-6' />
                    </div>
                    <p className='text-lg font-medium text-foreground'>
                        {finishedTickets.length ? 'Чергу на сьогодні завершено' : 'На сьогодні немає талонів'}
                    </p>
                </div>
            )}
        </div>
    );
};
