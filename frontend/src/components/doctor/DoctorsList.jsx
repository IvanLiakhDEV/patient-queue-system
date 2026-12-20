import React from 'react';
import { useGetDoctors } from '@/features/doctors/hooks';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn, formatWorkingDays } from '@/lib/utils';
import { MoreHorizontalIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
export const DoctorsList = ({ doctors, isLoading, isError, error }) => {
    return (
        <div className='overflow-x-auto rounded-2xl border border-border bg-card'>
            <Table>
                <TableHeader className='bg-muted/50 text-muted-foreground'>
                    <TableRow className='hover:bg-transparent'>
                        <TableHead className='p-4'>Лікар</TableHead>
                        <TableHead>Спеціальність</TableHead>
                        <TableHead>Кабінет / Поверх</TableHead>
                        <TableHead>Тривалість</TableHead>
                        <TableHead>Робочі дні</TableHead>
                        <TableHead>Статус</TableHead>
                        <TableHead className='w-12 text-right'>
                            <span className='sr-only'>Дії</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody className='text-muted-foreground'>
                    {isLoading && (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className='p-6 text-center'>
                                Завантаження...
                            </TableCell>
                        </TableRow>
                    )}

                    {!isLoading && isError && (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className='p-6 text-center text-destructive'>
                                {error?.message ?? 'Не вдалося завантажити список лікарів'}
                            </TableCell>
                        </TableRow>
                    )}

                    {!isLoading && !isError && doctors.length === 0 && (
                        <TableRow>
                            <TableCell
                                colSpan={7}
                                className='p-6 text-center'>
                                Лікарів поки немає
                            </TableCell>
                        </TableRow>
                    )}

                    {!isLoading &&
                        !isError &&
                        doctors.map(doctor => {
                            const fullName = [doctor.userId?.firstName, doctor.userId?.lastName].filter(Boolean).join(' ') || '—';
                            return (
                                <TableRow
                                    key={doctor._id}
                                    className='transition-colors hover:bg-muted/40'>
                                    <TableCell className=' p-4'>
                                        <div className='font-semibold text-foreground'>{fullName}</div>
                                        <div className='text-xs text-muted-foreground'>{doctor.userId?.email}</div>
                                    </TableCell>
                                    <TableCell className='text-foreground'>{doctor.specialty || '—'}</TableCell>
                                    <TableCell className='tabular-nums'>
                                        {doctor.cabinet || '—'} / {doctor.floor || '—'}
                                    </TableCell>
                                    <TableCell className=' tabular-nums'>
                                        {doctor.appointmentDuration ? `${doctor.appointmentDuration} хв` : '—'}
                                    </TableCell>
                                    <TableCell>{formatWorkingDays(doctor.schedule)}</TableCell>
                                    <TableCell>
                                        <Badge variant={doctor.isActive ? '' : 'destructive'}>
                                            {doctor.isActive ? 'Активний' : 'Неактивний'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className='text-right'>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger
                                                render={
                                                    <Button
                                                        variant='ghost'
                                                        size='icon'
                                                        className='size-8'
                                                        aria-label='Відкрити меню дій'>
                                                        <MoreHorizontalIcon className='size-4' />
                                                    </Button>
                                                }
                                            />
                                            <DropdownMenuContent align='end'>
                                                <DropdownMenuItem>Редагувати</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className={cn(doctor.isActive && 'text-destructive focus:text-destructive')}>
                                                    {doctor.isActive ? 'Деактивувати' : 'Активувати'}
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                </TableBody>
            </Table>
        </div>
    );
};
