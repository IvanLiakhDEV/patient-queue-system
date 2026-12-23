import React, { useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/ui/toast';
import { updateDoctorSchema } from '../schema';
import { useDoctorSchedule, useUpdateDoctor } from '../hooks';
import { mapDoctorToValues } from '../utils';
import { DoctorForm } from './DoctorForm';

export const EditDoctorDialog = ({ open, onOpenChange, doctor }) => {
    const {
        register,
        handleSubmit,
        control,
        reset,
        getValues,
        formState: { errors, dirtyFields },
    } = useForm({
        resolver: zodResolver(updateDoctorSchema),
        defaultValues: mapDoctorToValues(doctor),
    });

    const { mutate: updateDoctor, isPending, error, reset: resetMutation } = useUpdateDoctor();

    const { scheduleFields, handleAddDay, handleRemoveDay } = useDoctorSchedule({
        control,
        getValues,
    });

    useEffect(() => {
        if (open && doctor) {
            reset(mapDoctorToValues(doctor));
            resetMutation();
        }
    }, [open, doctor, reset, resetMutation]);

    const handleOpenChange = nextOpen => {
        if (!nextOpen) {
            resetMutation();
        }
        onOpenChange?.(nextOpen);
    };

    const onSubmit = values => {
        if (!doctor?._id) return;

        const changedPayload = {};

        ['firstName', 'lastName', 'specialty', 'cabinet', 'floor', 'appointmentDuration'].forEach(key => {
            if (dirtyFields[key]) {
                changedPayload[key] = values[key];
            }
        });

        if (dirtyFields.schedule) {
            changedPayload.schedule = values.schedule.map(day => ({
                dayOfWeek: Number(day.dayOfWeek),
                startTime: day.startTime,
                endTime: day.endTime,
            }));
        }

        if (Object.keys(changedPayload).length === 0) {
            handleOpenChange(false);
            return;
        }

        updateDoctor(
            { id: doctor._id, data: changedPayload },
            {
                onSuccess: () => {
                    toast.add({
                        type: 'success',
                        title: 'Лікаря оновлено',
                    });
                    handleOpenChange(false);
                },
            },
        );
    };

    const scheduleError = errors.schedule?.root?.message ?? errors.schedule?.message;
    return (
        <DoctorForm
            mode='edit'
            open={open}
            handleOpenChange={handleOpenChange}
            onSubmit={handleSubmit(onSubmit)}
            errors={errors}
            isPending={isPending}
            register={register}
            control={control}
            error={error}
            scheduleFields={scheduleFields}
            onAddDay={handleAddDay}
            onRemoveDay={handleRemoveDay}
            scheduleError={scheduleError}
        />
    );
};
