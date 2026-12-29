import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { DoctorsList } from '@/features/doctors/components/DoctorsList';
import { useGetDoctors } from '@/features/doctors/hooks';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import { CreateDoctorDialog } from '@/features/doctors/components/CreateDoctorDialog';

export const Doctors = () => {
    const [page, setPage] = useState(1);
    const limit = 20;

    const { data, isLoading, isError, error } = useGetDoctors({ page, limit });
    const doctors = data?.doctors ?? [];
    const totalPages = data?.pagination?.totalPages ?? 1;
    const pages = new Set([1, totalPages, page - 1, page, page + 1]);
    const pageNumbers = [...pages].filter(n => n >= 1 && n <= totalPages).sort((a, b) => a - b);

    const [showDialog, setShowDialog] = useState(false);

    return (
        <div className='space-y-6'>
            <header className='flex flex-wrap items-center justify-between gap-3'>
                <h1 className='text-2xl font-semibold text-foreground'>Керування лікарями</h1>
                <Button
                    size='lg'
                    className='cursor-pointer'
                    onClick={() => {
                        setShowDialog(true);
                    }}>
                    <Plus className='size-4' />
                    Додати лікаря
                </Button>
            </header>

            <main className='space-y-4'>
                <DoctorsList
                    doctors={doctors}
                    onDeleted={() => {
                        if (page > 1 && doctors.length === 1) setPage(page - 1);
                    }}
                    isLoading={isLoading}
                    isError={isError}
                    error={error}
                />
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
                <CreateDoctorDialog
                    open={showDialog}
                    onOpenChange={setShowDialog}
                />
            </main>
        </div>
    );
};
