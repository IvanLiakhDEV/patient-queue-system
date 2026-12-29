import queryClient from '@/lib/queryClient';
import { createDoctor, deleteDoctor, getDoctorById, getDoctors, getDoctorSlots, updateDoctor } from './api';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useFieldArray } from 'react-hook-form';
import { DAYS_OF_WEEK } from '@/lib/constants';

export const useGetDoctors = ({ search = '', page, limit }) => {
    return useQuery({
        queryKey: ['doctors', { search, page, limit }],
        queryFn: () => getDoctors({ search, page, limit }),
        placeholderData: prev => prev,
    });
};

export const useGetDoctor = id => {
    return useQuery({
        queryKey: ['doctor', id],
        queryFn: () => getDoctorById(id),
        enabled: Boolean(id),
    });
};

export const useGetDoctorSlots = ({ doctorId, date }) => {
    return useQuery({
        queryKey: ['doctor-slots', doctorId, date],
        queryFn: () => getDoctorSlots({ doctorId, date }),
        enabled: Boolean(doctorId && date),
    });
};
export const useCreateDoctor = () =>
    useMutation({
        mutationFn: createDoctor,
    });
export const useUpdateDoctor = () => {
    return useMutation({
        mutationFn: ({ id, data }) => updateDoctor({ id, data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctors'] });
        },
    });
};
export const useDeleteDoctor = () =>
    useMutation({
        mutationFn: deleteDoctor,
        onSuccess: (_, id) => {
            queryClient.removeQueries({ queryKey: ['doctor', id] });
            queryClient.removeQueries({ queryKey: ['doctor-slots', id] });
            return queryClient.invalidateQueries({ queryKey: ['doctors'] });
        },
    });

export const useDoctorSchedule = ({ control, getValues }) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: 'schedule',
    });

    const handleAddDay = () => {
        const currentSchedule = getValues('schedule') ?? [];
        const usedDays = new Set(currentSchedule.map(item => Number(item.dayOfWeek)));
        const freeDay = DAYS_OF_WEEK.find(d => !usedDays.has(d.value))?.value ?? 1;

        append({
            dayOfWeek: freeDay,
            startTime: '09:00',
            endTime: '17:00',
        });
    };

    return {
        scheduleFields: fields,
        handleAddDay,
        handleRemoveDay: remove,
    };
};
