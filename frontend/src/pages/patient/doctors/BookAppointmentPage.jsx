import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, CalendarDays, Clock, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/toast';
import { useCreateAppointment } from '@/features/appointments/hooks';
import { useGetDoctor, useGetDoctorSlots } from '@/features/doctors/hooks';
import { DAY_LABELS } from '@/lib/constants';
import queryClient from '@/lib/queryClient';
import { cn } from '@/lib/utils';

const getUpcomingDays = count => {
    const days = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    for (let i = 0; i < count; i++) {
        const date = new Date(base);
        date.setDate(base.getDate() + i);
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');

        days.push({
            dateStr: `${yyyy}-${mm}-${dd}`,
            dayOfWeek: date.getDay(),
            dayShort: DAY_LABELS[date.getDay()],
            dateLabel: date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }),
        });
    }

    return days;
};

export const BookAppointmentPage = () => {
    const { id: doctorId } = useParams();
    const navigate = useNavigate();

    const { data: doctor, isLoading: isDoctorLoading, isError: isDoctorError, error: doctorError } = useGetDoctor(doctorId);
    const upcomingDays = useMemo(() => getUpcomingDays(14), []);

    const workingDaysSet = useMemo(
        () => new Set((doctor?.schedule ?? []).map(day => Number(day.dayOfWeek))),
        [doctor?.schedule],
    );

    const [selectedDate, setSelectedDate] = useState('');
    const [selectedSlot, setSelectedSlot] = useState(null);

    const defaultDate = useMemo(
        () => (upcomingDays.find(day => workingDaysSet.has(day.dayOfWeek)) ?? upcomingDays[0]).dateStr,
        [upcomingDays, workingDaysSet],
    );
    const activeDate = selectedDate || (doctor ? defaultDate : '');

    const {
        data: slots = [],
        isLoading: isSlotsLoading,
        isError: isSlotsError,
        error: slotsError,
    } = useGetDoctorSlots({ doctorId, date: activeDate });

    const { mutate: createAppointment, isPending } = useCreateAppointment();

    const handleSelectDate = dateStr => {
        setSelectedDate(dateStr);
        setSelectedSlot(null);
    };

    const handleConfirmBooking = () => {
        if (!selectedSlot) return;

        createAppointment(
            { doctorId, startTime: selectedSlot.startTime },
            {
                onSuccess: () => {
                    toast.add({
                        type: 'success',
                        title: 'Запис створено',
                        description: `Ви записані на ${activeDate} о ${selectedSlot.time}`,
                    });
                    navigate('/appointments');
                },
                onError: err => {
                    if (err.status === 409) {
                        toast.add({
                            type: 'error',
                            title: 'Слот уже зайнятий',
                            description: 'Хтось щойно забронював цей час. Оберіть інший слот.',
                        });
                        setSelectedSlot(null);
                        queryClient.invalidateQueries({ queryKey: ['doctor-slots', doctorId, activeDate] });
                        return;
                    }

                    toast.add({
                        type: 'error',
                        title: 'Не вдалося створити запис',
                        description: err.message,
                    });
                },
            },
        );
    };

    if (isDoctorLoading) {
        return <p className='text-base text-muted-foreground'>Завантаження профілю лікаря...</p>;
    }

    if (isDoctorError || !doctor) {
        return (
            <div className='space-y-4'>
                <Button
                    variant='outline'
                    render={<Link to='/doctors' />}
                    className='h-11'>
                    <ArrowLeft className='size-4' />
                    До списку лікарів
                </Button>
                <div className='rounded-xl border border-destructive/30 bg-card p-4 text-base text-destructive'>
                    {doctorError?.message || 'Лікаря не знайдено'}
                </div>
            </div>
        );
    }

    const fullName = `${doctor.userId?.firstName ?? ''} ${doctor.userId?.lastName ?? ''}`.trim();

    return (
        <div className='space-y-6'>
            <div>
                <Button
                    variant='ghost'
                    render={<Link to='/doctors' />}
                    className='h-11 px-3 text-base'>
                    <ArrowLeft className='size-4' />
                    До списку лікарів
                </Button>
            </div>

            <section className='rounded-xl border border-border bg-card p-5'>
                <div className='flex flex-wrap items-start justify-between gap-4'>
                    <div className='space-y-1'>
                        <h1 className='text-2xl font-semibold text-foreground'>{fullName}</h1>
                        <p className='text-base text-muted-foreground'>{doctor.specialty}</p>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                        <Badge
                            variant='secondary'
                            className='px-3 py-1 text-sm'>
                            <MapPin className='mr-1.5 size-4' />
                            Каб. {doctor.cabinet} · {doctor.floor} пов.
                        </Badge>
                        <Badge
                            variant='secondary'
                            className='px-3 py-1 text-sm'>
                            <Clock className='mr-1.5 size-4' />
                            {doctor.appointmentDuration} хв
                        </Badge>
                    </div>
                </div>
            </section>

            <section className='space-y-3 rounded-xl border border-border bg-card p-5'>
                <div className='flex items-center gap-2'>
                    <CalendarDays className='size-5 text-primary' />
                    <h2 className='text-lg font-semibold text-foreground'>1. Оберіть дату</h2>
                </div>

                <div className='grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7'>
                    {upcomingDays.map(day => {
                        const isWorking = workingDaysSet.has(day.dayOfWeek);
                        const isSelected = activeDate === day.dateStr;

                        return (
                            <button
                                key={day.dateStr}
                                type='button'
                                disabled={!isWorking}
                                onClick={() => handleSelectDate(day.dateStr)}
                                className={cn(
                                    'flex min-h-14 flex-col items-center justify-center rounded-lg border px-2 py-2 text-sm transition-colors',
                                    isSelected
                                        ? 'border-primary bg-primary text-primary-foreground font-semibold'
                                        : 'border-border bg-background text-foreground hover:bg-accent',
                                    !isWorking && 'cursor-not-allowed opacity-45 hover:bg-background',
                                )}>
                                <span className='text-xs uppercase opacity-80'>{day.dayShort}</span>
                                <span className='text-base'>{day.dateLabel}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className='space-y-3 rounded-xl border border-border bg-card p-5'>
                <h2 className='text-lg font-semibold text-foreground'>2. Оберіть вільний час</h2>

                {isSlotsLoading && <p className='text-base text-muted-foreground'>Завантаження вільних слотів...</p>}

                {isSlotsError && (
                    <p className='text-base text-destructive'>{slotsError?.message || 'Не вдалося завантажити слоти'}</p>
                )}

                {!isSlotsLoading && !isSlotsError && slots.length === 0 && (
                    <p className='text-base text-muted-foreground'>На обрану дату вільних слотів немає. Спробуйте інший день.</p>
                )}

                {!isSlotsLoading && !isSlotsError && slots.length > 0 && (
                    <div className='grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6'>
                        {slots.map(slot => {
                            const isSelected = selectedSlot?.startTime === slot.startTime;
                            return (
                                <Button
                                    key={slot.startTime}
                                    type='button'
                                    variant={isSelected ? 'default' : 'outline'}
                                    onClick={() => setSelectedSlot(slot)}
                                    className='h-11 text-base'>
                                    {slot.time}
                                </Button>
                            );
                        })}
                    </div>
                )}

                {selectedSlot && (
                    <div className='pt-3'>
                        <Separator className='mb-4' />
                        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                            <div className='space-y-0.5'>
                                <p className='text-sm text-muted-foreground'>Обраний прийом</p>
                                <p className='text-base font-semibold text-foreground'>
                                    {activeDate} о {selectedSlot.time} · {fullName}
                                </p>
                            </div>
                            <Button
                                type='button'
                                disabled={isPending}
                                onClick={handleConfirmBooking}
                                className='h-11 px-6 text-base'>
                                {isPending ? 'Збереження...' : 'Підтвердити запис'}
                            </Button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
};
