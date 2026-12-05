import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordField } from '@/components/ui/passwordField';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@/components/schemas/authSchemas';
import { useLogin } from '@/features/auth/hooks';
import { useNavigate } from 'react-router';
export const LoginForm = () => {
    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
    });

    const { mutate: loginUser, isPending, isSuccess, error } = useLogin();

    const onSubmit = data => {
        loginUser(data);
    };

    useEffect(() => {
        if (isSuccess) {
            navigate('/', { replace: true });
        }
    }, [isSuccess]);

    return (
        <form
            autoComplete='off'
            onSubmit={handleSubmit(onSubmit)}
            noValidate>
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
                    disabled={isPending}
                    className='w-full py-5'
                    type='submit'>
                    {isPending ? 'Вхід...' : 'Увійти'}
                </Button>
                {error && <FieldError>{error.message}</FieldError>}
            </FieldGroup>
        </form>
    );
};
