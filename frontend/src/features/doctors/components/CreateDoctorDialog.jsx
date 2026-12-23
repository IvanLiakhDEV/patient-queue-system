import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/components/ui/toast';
import { DAYS_OF_WEEK } from '@/lib/constants';
import { createDoctorSchema } from '@/features/doctors/schema';
import { useCreateDoctor, useDoctorSchedule } from '../hooks';
import { DoctorForm } from './DoctorForm';

export function CreateDoctorDialog({ open, onOpenChange }) {
    const {
        register,
        handleSubmit,
        control,
        reset,
        setValue,
        getValues,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(createDoctorSchema),
        defaultValues: {
            appointmentDuration: 30,
            schedule: [],
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            specialty: '',
            cabinet: '',
            floor: '',
        },
    });
    const { scheduleFields, handleAddDay, handleRemoveDay } = useDoctorSchedule({
        control,
        getValues,
    });

    const { mutate: createDoctor, isPending, error, reset: resetMutation } = useCreateDoctor();

    const handleOpenChange = nextOpen => {
        if (!nextOpen) {
            reset();
            resetMutation();
        }
        onOpenChange(nextOpen);
    };

    const onSubmit = values => {
        const payload = {
            ...values,
            schedule: (values.schedule ?? []).map(day => ({
                dayOfWeek: Number(day.dayOfWeek),
                startTime: day.startTime,
                endTime: day.endTime,
            })),
        };

        createDoctor(payload, {
            onSuccess: () => {
                toast.add({
                    type: 'success',
                    title: 'Лікаря додано',
                    description: [values.firstName, values.lastName].filter(Boolean).join(' ') || undefined,
                });
                handleOpenChange(false);
            },
        });
    };

    const scheduleError = errors.schedule?.root?.message ?? errors.schedule?.message;

    return (
        <DoctorForm
            mode='create'
            open={open}
            handleOpenChange={handleOpenChange}
            onSubmit={handleSubmit(onSubmit)}
            errors={errors}
            control={control}
            setValue={setValue}
            register={register}
            isPending={isPending}
            error={error}
            scheduleFields={scheduleFields}
            onAddDay={handleAddDay}
            onRemoveDay={handleRemoveDay}
            scheduleError={scheduleError}
        />
    );
}
