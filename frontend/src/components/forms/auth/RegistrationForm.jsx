import React from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordField } from '@/components/ui/passwordField';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@/components/schemas/authSchemas';
import { useRegister } from '@/features/auth/hooks';

export const RegistrationForm = ({ onSwitchTab }) => {
    const { mutate: registerUser, isPending, error } = useRegister();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async data => {
        registerUser(data, {
            onSuccess: () => {
                onSwitchTab?.();
            },
        });
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate='true'>
            <FieldGroup className='gap-4'>
                <div className='flex gap-4'>
                    <Field data-invalid={!!errors.firstName}>
                        <FieldLabel htmlFor='fieldgroup-firstName'>Ім`я</FieldLabel>
                        <Input
                            id='fieldgroup-firstName'
                            {...register('firstName')}
                        />
                        {errors.firstName && <FieldError>{errors.firstName.message}</FieldError>}
                    </Field>
                    <Field data-invalid={!!errors.lastName}>
                        <FieldLabel htmlFor='fieldgroup-lastName'>Прізвище</FieldLabel>
                        <Input
                            id='fieldgroup-lastName'
                            {...register('lastName')}
                        />
                        {errors.lastName && <FieldError>{errors.lastName.message}</FieldError>}
                    </Field>
                </div>
                <Field data-invalid={!!errors.email}>
                    <FieldLabel htmlFor='fieldgroup-email'>Електронна пошта</FieldLabel>
                    <Input
                        type='email'
                        id='fieldgroup-email'
                        placeholder='example@mail.com'
                        {...register('email')}
                    />
                    {errors.email && <FieldError>{errors.email.message}</FieldError>}
                </Field>
                <PasswordField
                    data-invalid={!!errors.password}
                    error={errors.password}
                    {...register('password')}
                />
                <Field orientation='horizontal'>
                    <Button
                        className='w-full py-5'
                        type='submit'
                        disabled={isPending}>
                        {isPending ? 'Реєстрація...' : 'Зареєструватися'}
                    </Button>
                </Field>
                {error && <FieldError>{error.message}</FieldError>}
            </FieldGroup>
        </form>
    );
};
