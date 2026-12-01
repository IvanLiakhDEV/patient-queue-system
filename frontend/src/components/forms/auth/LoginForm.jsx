import React from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordField } from '@/components/ui/passwordField';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/components/schemas/authSchemas';
export const LoginForm = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
    });
    const onSubmit = async data => {
        console.log(data);
    };
    return (
        <form
            autoComplete='off'
            onSubmit={handleSubmit(onSubmit)}
            noValidate='true'>
            <FieldGroup>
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
                    error={errors.password}
                    {...register('password')}
                />
                <Button
                    className='w-full py-5'
                    type='submit'>
                    Увійти
                </Button>
            </FieldGroup>
        </form>
    );
};
