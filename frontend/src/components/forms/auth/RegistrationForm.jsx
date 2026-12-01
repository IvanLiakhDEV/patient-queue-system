import React from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordField } from '@/components/ui/passwordField';
export const RegistrationForm = () => {
    return (
        <form
            className=''
            autoComplete='off'>
            <FieldGroup className='gap-4'>
                <div className='flex flex-col xs:flex-row gap-4'>
                    <Field>
                        <FieldLabel htmlFor='fieldgroup-firstName'>Ім`я</FieldLabel>
                        <Input id='fieldgroup-firstName' />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor='fieldgroup-lastName'>Прізвище</FieldLabel>
                        <Input id='fieldgroup-lastName' />
                    </Field>
                </div>
                <Field>
                    <FieldLabel htmlFor='fieldgroup-email'>Електронна пошта</FieldLabel>
                    <Input
                        type='email'
                        id='fieldgroup-email'
                        placeholder='example@mail.com'
                    />
                </Field>
                <PasswordField />
                <Field orientation='horizontal'>
                    <Button className='w-full py-5'>Створити аккаунт</Button>
                </Field>
            </FieldGroup>
        </form>
    );
};
