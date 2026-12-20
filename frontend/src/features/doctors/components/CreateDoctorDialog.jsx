import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox';
import { createDoctorSchema } from '@/features/doctors/schema';
import { DOCTOR_SPECIALTIES } from '@/lib/constants';
import { handleGeneratePassword } from '@/lib/utils';
import { useCreateDoctor } from '../hooks';

function FormField({ id, label, error, className = '', children }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {error && <FieldError className='text-xs'>{error.message}</FieldError>}
        </div>
    );
}

export function CreateDoctorDialog({ open, onOpenChange }) {
    const {
        register,
        handleSubmit,
        control,
        reset,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(createDoctorSchema),
        defaultValues: { password: '', schedule: [], specialty: '' },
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
        createDoctor(values, {
            onSuccess: () => handleOpenChange(false),
        });
    };

    const apiErrorMessage = error?.response?.data?.message ?? error?.message;

    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}>
            <DialogContent className='sm:max-w-xl'>
                <DialogHeader>
                    <DialogTitle className='text-xl font-semibold'>Додати лікаря</DialogTitle>
                    <DialogDescription>
                        Заповніть дані облікового запису та кабінету. Після створення лікар з’явиться у списку.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className='space-y-4'>
                    <div className='grid gap-3 sm:grid-cols-2'>
                        <FormField
                            id='firstName'
                            label="Ім'я"
                            error={errors.firstName}>
                            <Input
                                id='firstName'
                                {...register('firstName')}
                            />
                        </FormField>
                        <FormField
                            id='lastName'
                            label='Прізвище'
                            error={errors.lastName}>
                            <Input
                                id='lastName'
                                {...register('lastName')}
                            />
                        </FormField>
                    </div>

                    <FormField
                        id='email'
                        label='Email'
                        error={errors.email}>
                        <Input
                            id='email'
                            type='email'
                            autoComplete='off'
                            {...register('email')}
                        />
                    </FormField>

                    <FormField
                        id='password'
                        label='Тимчасовий пароль'
                        error={errors.password}>
                        <div className='flex items-center gap-2'>
                            <Input
                                id='password'
                                autoComplete='new-password'
                                className='flex-1'
                                {...register('password')}
                            />
                            <Button
                                type='button'
                                variant='outline'
                                className='shrink-0 gap-2'
                                onClick={() => handleGeneratePassword({ setValue })}>
                                <Key className='size-4' />
                                <span>Згенерувати</span>
                            </Button>
                        </div>
                    </FormField>

                    <FormField
                        id='specialty'
                        label='Спеціальність'
                        error={errors.specialty}
                        className='border-t pt-4'>
                        <Controller
                            name='specialty'
                            control={control}
                            render={({ field }) => (
                                <Combobox
                                    items={DOCTOR_SPECIALTIES}
                                    value={field.value ?? ''}
                                    onValueChange={val => field.onChange(val ?? '')}>
                                    <ComboboxInput
                                        id='specialty'
                                        placeholder='Виберіть спеціальність'
                                    />
                                    <ComboboxContent>
                                        <ComboboxEmpty>Нічого не знайдено.</ComboboxEmpty>
                                        <ComboboxList>
                                            {item => (
                                                <ComboboxItem
                                                    key={item}
                                                    value={item}>
                                                    {item}
                                                </ComboboxItem>
                                            )}
                                        </ComboboxList>
                                    </ComboboxContent>
                                </Combobox>
                            )}
                        />
                    </FormField>

                    <div className='grid gap-3 sm:grid-cols-3'>
                        <FormField
                            id='cabinet'
                            label='Кабінет'
                            error={errors.cabinet}>
                            <Input
                                id='cabinet'
                                placeholder='104'
                                {...register('cabinet')}
                            />
                        </FormField>
                        <FormField
                            id='floor'
                            label='Поверх'
                            error={errors.floor}>
                            <Input
                                id='floor'
                                placeholder='1а'
                                {...register('floor')}
                            />
                        </FormField>
                        <FormField
                            id='appointmentDuration'
                            label='Прийом (хв)'
                            error={errors.appointmentDuration}>
                            <Input
                                id='appointmentDuration'
                                type='number'
                                min={5}
                                max={120}
                                {...register('appointmentDuration')}
                            />
                        </FormField>
                    </div>

                    {apiErrorMessage && <FieldError className='text-xs'>{apiErrorMessage}</FieldError>}

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button
                                type='button'
                                variant='outline'
                                disabled={isPending}>
                                Скасувати
                            </Button>
                        </DialogClose>
                        <Button
                            type='submit'
                            disabled={isPending}>
                            {isPending ? 'Збереження...' : 'Створити'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
