import { useRef, useState } from 'react';
import { NoShowDialog } from '@/features/tickets/components/NoShowDialog';
import { toast } from '@/components/ui/toast';
import { CurrentTicketCard } from '@/features/tickets/components/CurrentTicketCard';
import { QueueTicketCard } from '@/features/tickets/components/QueueTicketCard';
import { RefreshCw, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGetDoctorQueue, useCallNextPatient, useCompleteVisit, useMarkNoShow } from '@/features/tickets/hooks';

export const DoctorQueuePage = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetDoctorQueue();
    const { currentTicket, waitingTickets = [], finishedTickets = [] } = data ?? {};
    const call = useCallNextPatient();
    const complete = useCompleteVisit();
    const noShow = useMarkNoShow();
    const [selectedId, setSelectedId] = useState(null);
    const busy = noShow.isPending || call.isPending || complete.isPending;

    const actionPending = useRef(false);

    const runAction = (mutation, ticketId, onSuccess) => {
        if (actionPending.current || busy) return;
        actionPending.current = true;
        mutation.mutate(ticketId, {
            onSuccess,
            onError: err => toast.add({ type: 'error', title: 'Помилка', description: err.message }),
            onSettled: () => {
                actionPending.current = false;
            },
        });
    };

    const handleCall = () => {
        runAction(call, undefined, result => {
            toast.add({
                type: 'success',
                title: result.nextTicket ? 'Пацієнта викликано' : 'У черзі немає пацієнтів',
            });
        });
    };

    const handleComplete = () => {
        runAction(complete, currentTicket._id, () => {
            toast.add({ type: 'success', title: 'Прийом завершено' });
        });
    };

    const handleNoShow = () => {
        runAction(noShow, selectedId, () => {
            setSelectedId(null);
            toast.add({ type: 'success', title: 'Неявку позначено' });
        });
    };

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
                    disabled={busy || isFetching}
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
            {data && !isError && !empty && (
                <CurrentTicketCard
                    ticket={currentTicket}
                    next={waitingTickets[0]}
                    disabled={busy}
                    onCall={handleCall}
                    onComplete={handleComplete}
                    onNoShow={() => setSelectedId(currentTicket._id)}
                />
            )}
            {!isError && waitingTickets.length > 0 && (
                <section className='space-y-3'>
                    <h2 className='text-lg font-semibold'>Очікують ({waitingTickets.length})</h2>
                    {waitingTickets.map(ticket => (
                        <QueueTicketCard key={ticket._id} ticket={ticket} />
                    ))}
                </section>
            )}
            {!isError && finishedTickets.length > 0 && (
                <details className='space-y-3'>
                    <summary className='cursor-pointer text-lg font-semibold'>
                        Завершені прийоми та неявки ({finishedTickets.length})
                    </summary>
                    {finishedTickets.map(ticket => (
                        <QueueTicketCard key={ticket._id} ticket={ticket} />
                    ))}
                </details>
            )}
            {!isError && currentTicket && selectedId === currentTicket._id && (
                <NoShowDialog
                    ticket={currentTicket}
                    disabled={busy}
                    isPending={noShow.isPending}
                    onCancel={() => setSelectedId(null)}
                    onConfirm={handleNoShow}
                />
            )}
        </div>
    );
};
