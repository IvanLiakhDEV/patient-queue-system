import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Clock, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useGetDoctors } from '@/features/doctors/hooks';
import { DAY_LABELS } from '@/lib/constants';

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

const getInitials = user => {
    const first = user?.firstName?.[0] ?? '';
    const last = user?.lastName?.[0] ?? '';
    return `${first}${last}`.toUpperCase() || 'Л';
};

const formatWorkingDays = schedule => {
    if (!schedule?.length) return 'Графік не вказано';
    const daySet = new Set(schedule.map(day => Number(day.dayOfWeek)));
    return DAY_ORDER.filter(day => daySet.has(day))
        .map(day => DAY_LABELS[day])
        .join(', ');
};

export const DoctorsPage = () => {
    const [search, setSearch] = useState('');
    const [specialty, setSpecialty] = useState('all');
    const [floor, setFloor] = useState('all');

    const { data, isLoading, isError, error } = useGetDoctors({ page: 1, limit: 100 });
    const doctors = useMemo(() => data?.doctors ?? [], [data?.doctors]);

    const specialties = useMemo(
        () => [...new Set(doctors.map(doc => doc.specialty).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uk')),
        [doctors],
    );

    const floors = useMemo(
        () => [...new Set(doctors.map(doc => doc.floor).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uk', { numeric: true })),
        [doctors],
    );

    const filteredDoctors = useMemo(() => {
        const query = search.trim().toLowerCase();
        return doctors.filter(doc => {
            if (specialty !== 'all' && doc.specialty !== specialty) return false;
            if (floor !== 'all' && doc.floor !== floor) return false;
            if (!query) return true;

            const fullName = `${doc.userId?.firstName ?? ''} ${doc.userId?.lastName ?? ''}`.toLowerCase();
            return (
                fullName.includes(query) ||
                doc.specialty?.toLowerCase().includes(query) ||
                doc.cabinet?.toLowerCase().includes(query)
            );
        });
    }, [doctors, search, specialty, floor]);

    return (
        <div className='space-y-6'>
            <header className='space-y-1'>
                <h1 className='text-2xl font-semibold text-foreground'>Лікарі</h1>
                <p className='text-base text-muted-foreground'>
                    Оберіть спеціаліста, щоб переглянути календар на 14 днів вперед і вільні слоти.
                </p>
            </header>

            <section className='rounded-xl border border-border bg-card p-3 sm:p-4'>
                <div className='flex flex-col gap-3 md:flex-row md:items-center'>
                    <div className='relative flex-1'>
                        <Search className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground' />
                        <Input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Пошук за ім'ям, спеціальністю або кабінетом..."
                            className='h-11 pl-10 text-base'
                        />
                    </div>

                    <div className='flex flex-col gap-3 sm:flex-row'>
                        <Select
                            value={specialty}
                            onValueChange={setSpecialty}>
                            <SelectTrigger className='h-11 w-full text-base sm:w-52'>
                                <SelectValue placeholder='Усі спеціальності' />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='all'>Усі спеціальності</SelectItem>
                                {specialties.map(item => (
                                    <SelectItem
                                        key={item}
                                        value={item}>
                                        {item}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select
                            value={floor}
                            onValueChange={setFloor}>
                            <SelectTrigger className='h-11 w-full text-base sm:w-44'>
                                <SelectValue placeholder='Усі поверхи' />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value='all'>Усі поверхи</SelectItem>
                                {floors.map(item => (
                                    <SelectItem
                                        key={item}
                                        value={item}>
                                        {item} поверх
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </section>

            {isLoading && <p className='text-base text-muted-foreground'>Завантаження списку лікарів...</p>}

            {isError && (
                <div className='rounded-xl border border-destructive/30 bg-card p-4 text-base text-destructive'>
                    {error?.message || 'Не вдалося завантажити список лікарів'}
                </div>
            )}

            {!isLoading && !isError && filteredDoctors.length === 0 && (
                <div className='rounded-xl border border-border bg-card p-8 text-center text-base text-muted-foreground'>
                    За вашим запитом лікарів не знайдено.
                </div>
            )}

            {!isLoading && !isError && filteredDoctors.length > 0 && (
                <section className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                    {filteredDoctors.map(doctor => {
                        const fullName = `${doctor.userId?.firstName ?? ''} ${doctor.userId?.lastName ?? ''}`.trim();
                        return (
                            <article
                                key={doctor._id}
                                className='flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs'>
                                <div className='space-y-4'>
                                    <div className='flex items-start justify-between gap-3'>
                                        <div className='flex items-center gap-3'>
                                            <div className='flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-base font-semibold text-foreground'>
                                                {getInitials(doctor.userId)}
                                            </div>
                                            <div>
                                                <h2 className='text-base font-semibold text-foreground'>{fullName}</h2>
                                                <p className='text-sm text-muted-foreground'>{doctor.specialty}</p>
                                            </div>
                                        </div>

                                        <Badge
                                            variant='secondary'
                                            className='shrink-0 rounded-md px-2.5 py-1 text-xs font-medium'>
                                            Каб. {doctor.cabinet} · {doctor.floor} пов.
                                        </Badge>
                                    </div>

                                    <div className='space-y-1.5 text-sm text-muted-foreground'>
                                        <p className='flex items-center gap-2'>
                                            <Clock className='size-4 shrink-0' />
                                            <span>
                                                Тривалість прийому: <strong className='font-semibold text-foreground'>{doctor.appointmentDuration} хв</strong>
                                            </span>
                                        </p>
                                        <p>
                                            Робочі дні:{' '}
                                            <strong className='font-semibold text-foreground'>{formatWorkingDays(doctor.schedule)}</strong>
                                        </p>
                                    </div>
                                </div>

                                <div className='mt-4 space-y-4'>
                                    <Separator />
                                    <Button
                                        render={<Link to={`/doctors/${doctor._id}`} />}
                                        className='h-11 w-full text-base'>
                                        Записатися
                                    </Button>
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </div>
    );
};
