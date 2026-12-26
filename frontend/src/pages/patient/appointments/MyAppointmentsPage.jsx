import React, { useState } from 'react';
import { Link } from 'react-router';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { toast } from '@/components/ui/toast';
import { CancelAppointmentDialog } from '@/features/appointments/components/CancelAppointmentDialog';
import { useCancelAppointment, useGetMyAppointments } from '@/features/appointments/hooks';
import { cn } from '@/lib/utils';

const STATUS_CONFIG = {
    booked: { label: 'Заплановано', variant: 'secondary' },
    cancelled: { label: 'Скасовано', variant: 'outline' },
    completed: { label: 'Завершено', variant: 'secondary' },
    no_show: { label: 'Неявка', variant: 'outline' },
};

const formatDate = isoString =>
    new Date(isoString).toLocaleDateString('uk-UA', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

const formatTimeRange = (startIso, endIso) => {
    const formatTime = value =>
        new Date(value).toLocaleTimeString('uk-UA', {
            hour: '2-digit',
            minute: '2-digit',
        });
    return `${formatTime(startIso)} – ${formatTime(endIso)}`;
};

export const MyAppointmentsPage = () => {
    const [filter, setFilter] = useState('upcoming');
    const [page, setPage] = useState(1);
    const [cancellingAppointment, setCancellingAppointment] = useState(null);
    const limit = 10;

    const { data, isLoading, isError, error } = useGetMyAppointments({ filter, page, limit });
    const { mutate: cancelAppointment, isPending: isCancelling } = useCancelAppointment();

    const appointments = data?.appointments ?? [];
    const totalPages = data?.pagination?.totalPages ?? 1;
    const pageNumbers = [...new Set([1, totalPages, page - 1, page, page + 1])]
        .filter(n => n >= 1 && n <= totalPages)
        .sort((a, b) => a - b);

    const handleChangeFilter = nextFilter => {
        setFilter(nextFilter);
        setPage(1);
    };

    const handleConfirmCancel = appointment => {
        cancelAppointment(appointment._id, {
            onSuccess: () => {
                toast.add({
                    type: 'success',
                    title: 'Запис скасовано',
                    description: 'Запис перенесено в історію, а час знову доступний для бронювання.',
                });
                setCancellingAppointment(null);
            },
            onError: err => {
                toast.add({
                    type: 'error',
                    title: 'Помилка скасування',
                    description: err.message,
                });
            },
        });
    };

    return (
        <div className='space-y-6'>
            <header className='flex flex-wrap items-center justify-between gap-4'>
                <div className='space-y-1'>
                    <h1 className='text-2xl font-semibold text-foreground'>Мої записи</h1>
                    <p className='text-base text-muted-foreground'>
                        Керуйте майбутніми візитами та переглядайте історію прийомів.
                    </p>
                </div>

                <Button
                    render={<Link to='/doctors' />}
                    className='h-11 px-5 text-base'>
                    Записатися до лікаря
                </Button>
            </header>

            <div className='inline-flex rounded-xl border border-border bg-card p-1'>
                {[
                    { value: 'upcoming', label: 'Майбутні' },
                    { value: 'history', label: 'Історія' },
                ].map(tab => {
                    const isActive = filter === tab.value;
                    return (
                        <button
                            key={tab.value}
                            type='button'
                            onClick={() => handleChangeFilter(tab.value)}
                            className={cn(
                                'min-h-11 rounded-lg px-5 text-base font-medium transition-colors',
                                isActive
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}>
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {isLoading && <p className='text-base text-muted-foreground'>Завантаження записів...</p>}

            {isError && (
                <div className='rounded-xl border border-destructive/30 bg-card p-4 text-base text-destructive'>
                    {error?.message || 'Не вдалося завантажити список записів'}
                </div>
            )}

            {!isLoading && !isError && appointments.length === 0 && (
                <div className='space-y-4 rounded-xl border border-border bg-card p-8 text-center'>
                    <p className='text-base text-muted-foreground'>
                        {filter === 'upcoming'
                            ? 'У вас поки немає запланованих записів.'
                            : 'Історія записів поки порожня.'}
                    </p>
                    {filter === 'upcoming' && (
                        <Button
                            render={<Link to='/doctors' />}
                            className='h-11 px-6 text-base'>
                            Обрати лікаря
                        </Button>
                    )}
                </div>
            )}

            {!isLoading && !isError && appointments.length > 0 && (
                <div className='space-y-3'>
                    {appointments.map(appointment => {
                        const doctor = appointment.doctorId;
                        const doctorUser = doctor?.userId;
                        const doctorName =
                            [doctorUser?.firstName, doctorUser?.lastName].filter(Boolean).join(' ') || 'Лікар';
                        const statusInfo = STATUS_CONFIG[appointment.status] ?? {
                            label: appointment.status,
                            variant: 'outline',
                        };
                        const canCancel = filter === 'upcoming' && appointment.status === 'booked';

                        return (
                            <article
                                key={appointment._id}
                                className='flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center'>
                                <div className='space-y-2'>
                                    <div className='flex flex-wrap items-center gap-2.5'>
                                        <h2 className='text-lg font-semibold text-foreground'>{doctorName}</h2>
                                        <Badge
                                            variant={statusInfo.variant}
                                            className={cn(
                                                'px-2.5 py-0.5 text-xs',
                                                appointment.status === 'cancelled' && 'border-destructive/40 text-destructive',
                                            )}>
                                            {statusInfo.label}
                                        </Badge>
                                    </div>

                                    {doctor?.specialty && (
                                        <p className='text-base text-muted-foreground'>{doctor.specialty}</p>
                                    )}

                                    <div className='flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground'>
                                        <span className='flex items-center gap-1.5'>
                                            <Calendar className='size-4' />
                                            {formatDate(appointment.startTime)}
                                        </span>
                                        <span className='flex items-center gap-1.5'>
                                            <Clock className='size-4' />
                                            {formatTimeRange(appointment.startTime, appointment.endTime)}
                                        </span>
                                        {doctor?.cabinet && (
                                            <span className='flex items-center gap-1.5'>
                                                <MapPin className='size-4' />
                                                Каб. {doctor.cabinet} · {doctor.floor} пов.
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {canCancel && (
                                    <Button
                                        type='button'
                                        variant='outline'
                                        onClick={() => setCancellingAppointment(appointment)}
                                        className='h-11 shrink-0 border-destructive/40 text-base text-destructive hover:bg-destructive/10'>
                                        Скасувати
                                    </Button>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}

            {!isError && !isLoading && totalPages > 1 && (
                <Pagination>
                    <PaginationContent className='flex-wrap'>
                        {page > 1 && (
                            <PaginationItem>
                                <PaginationPrevious
                                    text='Назад'
                                    onClick={e => {
                                        e.preventDefault();
                                        setPage(p => p - 1);
                                    }}
                                />
                            </PaginationItem>
                        )}

                        {pageNumbers.map((n, i) => {
                            const prev = pageNumbers[i - 1];
                            const needDots = prev && n - prev > 1;
                            return (
                                <React.Fragment key={n}>
                                    {needDots && (
                                        <PaginationItem>
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    )}
                                    <PaginationItem>
                                        <PaginationLink
                                            href='#'
                                            isActive={n === page}
                                            onClick={e => {
                                                e.preventDefault();
                                                setPage(n);
                                            }}>
                                            {n}
                                        </PaginationLink>
                                    </PaginationItem>
                                </React.Fragment>
                            );
                        })}

                        {page < totalPages && (
                            <PaginationItem>
                                <PaginationNext
                                    text='Далі'
                                    onClick={e => {
                                        e.preventDefault();
                                        setPage(p => p + 1);
                                    }}
                                />
                            </PaginationItem>
                        )}
                    </PaginationContent>
                </Pagination>
            )}

            <CancelAppointmentDialog
                appointment={cancellingAppointment}
                open={Boolean(cancellingAppointment)}
                onOpenChange={nextOpen => {
                    if (!nextOpen) setCancellingAppointment(null);
                }}
                onConfirm={handleConfirmCancel}
                isPending={isCancelling}
            />
        </div>
    );
};
