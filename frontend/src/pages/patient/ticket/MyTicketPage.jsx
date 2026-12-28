import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BellRing, Clock, MapPin, Ticket as TicketIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/toast';
import { useGetMyTickets } from '@/features/tickets/hooks';
import { cn } from '@/lib/utils';

const TICKET_STATUS_META = {
    waiting: {
        label: 'Очікує виклику',
        badgeClass: 'bg-secondary text-status-waiting',
    },
    called: {
        label: 'Вас викликано',
        badgeClass: 'bg-signal text-foreground font-semibold',
    },
    in_progress: {
        label: 'На прийомі',
        badgeClass: 'bg-primary text-primary-foreground',
    },
    completed: {
        label: 'Прийом завершено',
        badgeClass: 'bg-secondary text-muted-foreground',
    },
    no_show: {
        label: 'Неявка',
        badgeClass: 'bg-secondary text-status-no-show',
    },
};

const formatTicketNumber = number => `№ ${String(number).padStart(2, '0')}`;

const formatTimeRange = appointment => {
    if (!appointment?.startTime || !appointment?.endTime) return null;
    const format = value =>
        new Date(value).toLocaleTimeString('uk-UA', {
            hour: '2-digit',
            minute: '2-digit',
        });
    return `${format(appointment.startTime)} – ${format(appointment.endTime)}`;
};

export const MyTicketPage = () => {
    const { data: tickets = [], isLoading, isError, error } = useGetMyTickets();
    const previousStatuses = useRef(new Map());

    useEffect(() => {
        for (const ticket of tickets) {
            if (ticket.status !== 'called' || previousStatuses.current.get(ticket._id) !== 'waiting') continue;

            const cabinet = ticket.doctorId?.cabinet;
            toast.add({
                type: 'success',
                title: `Вас викликано за талоном ${formatTicketNumber(ticket.number)}`,
                description: cabinet ? `Підійдіть до кабінету ${cabinet}.` : 'Підійдіть до лікаря.',
            });
        }

        previousStatuses.current = new Map(tickets.map(ticket => [ticket._id, ticket.status]));
    }, [tickets]);

    const [todayLabel] = useState(() =>
        new Date().toLocaleDateString('uk-UA', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }),
    );

    return (
        <div className='space-y-6'>
            <header className='space-y-1'>
                <h1 className='text-2xl font-semibold text-foreground'>Мій талон</h1>
                <p className='text-base capitalize text-muted-foreground'>{todayLabel}</p>
            </header>

            {isLoading && <p className='text-base text-muted-foreground'>Завантаження талонів...</p>}

            {isError && (
                <div className='rounded-xl border border-destructive/30 bg-card p-4 text-base text-destructive'>
                    {error?.message || 'Не вдалося завантажити ваші талони'}
                </div>
            )}

            {!isLoading && !isError && tickets.length === 0 && (
                <div className='space-y-4 rounded-xl border border-border bg-card p-8 text-center'>
                    <div className='mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary'>
                        <TicketIcon className='size-6' />
                    </div>
                    <div className='space-y-1'>
                        <p className='text-lg font-medium text-foreground'>На сьогодні активних талонів немає</p>
                        <p className='text-base text-muted-foreground'>
                            Талон з&apos;явиться автоматично в день вашого запису або одразу після бронювання на сьогодні.
                        </p>
                    </div>
                    <div className='flex flex-wrap justify-center gap-3 pt-2'>
                        <Button
                            variant='outline'
                            render={<Link to='/appointments' />}
                            className='h-11 px-5 text-base'>
                            Мої записи
                        </Button>
                        <Button
                            render={<Link to='/doctors' />}
                            className='h-11 px-5 text-base'>
                            Записатися до лікаря
                        </Button>
                    </div>
                </div>
            )}

            {!isLoading && !isError && tickets.length > 0 && (
                <section className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    {tickets.map(ticket => {
                        const doctor = ticket.doctorId;
                        const doctorUser = doctor?.userId;
                        const doctorName =
                            [doctorUser?.firstName, doctorUser?.lastName].filter(Boolean).join(' ') || 'Лікар';
                        const statusMeta = TICKET_STATUS_META[ticket.status] ?? {
                            label: ticket.status,
                            badgeClass: 'bg-secondary text-foreground',
                        };
                        const timeRange = formatTimeRange(ticket.appointmentId);
                        const isCalled = ticket.status === 'called';

                        return (
                            <article
                                key={ticket._id}
                                className={cn(
                                    'flex flex-col justify-between rounded-xl border bg-card p-6 shadow-xs',
                                    isCalled ? 'border-signal ring-2 ring-signal/40' : 'border-border',
                                )}>
                                <div className='space-y-4'>
                                    <div className='flex items-start justify-between gap-4'>
                                        <div>
                                            <p className='text-sm text-muted-foreground'>Номер талона</p>
                                            <p className='text-4xl font-bold tracking-tight text-foreground'>
                                                {formatTicketNumber(ticket.number)}
                                            </p>
                                        </div>

                                        <Badge className={cn('px-3 py-1 text-sm', statusMeta.badgeClass)}>
                                            {statusMeta.label}
                                        </Badge>
                                    </div>

                                    {ticket.status === 'waiting' && ticket.queuePosition != null && (
                                        <div className='flex flex-wrap gap-x-8 gap-y-2 rounded-lg bg-secondary px-4 py-3'>
                                            <div>
                                                <p className='text-sm text-muted-foreground'>Позиція в черзі</p>
                                                <p className='text-lg font-semibold'>{ticket.queuePosition}</p>
                                            </div>
                                            <div>
                                                <p className='text-sm text-muted-foreground'>Орієнтовне очікування</p>
                                                <p className='text-lg font-semibold'>
                                                    {ticket.queuePosition === 1
                                                        ? 'Ви наступні'
                                                        : `${ticket.estimatedWaitMinutes} хв`}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {isCalled && (
                                        <div className='flex items-center gap-2.5 rounded-lg bg-signal/20 px-4 py-3 text-base font-medium text-foreground'>
                                            <BellRing className='size-5 shrink-0 text-status-called' />
                                            <span>Вас викликано! Будь ласка, підійдіть до кабінету {doctor?.cabinet}.</span>
                                        </div>
                                    )}

                                    <Separator />

                                    <div className='space-y-2'>
                                        <div>
                                            <h2 className='text-lg font-semibold text-foreground'>{doctorName}</h2>
                                            {doctor?.specialty && (
                                                <p className='text-base text-muted-foreground'>{doctor.specialty}</p>
                                            )}
                                        </div>

                                        <div className='flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground'>
                                            {doctor?.cabinet && (
                                                <span className='flex items-center gap-1.5'>
                                                    <MapPin className='size-4' />
                                                    Каб. {doctor.cabinet} · {doctor.floor} пов.
                                                </span>
                                            )}
                                            {timeRange && (
                                                <span className='flex items-center gap-1.5'>
                                                    <Clock className='size-4' />
                                                    {timeRange}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </div>
    );
};
