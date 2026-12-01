import React from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordField } from '@/components/ui/passwordField';

export const LoginForm = () => {
    return (
        <div className='w-full'>
            <form autoComplete='off'>
                <FieldGroup>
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
                        <Button className='w-full py-5'>Увійти</Button>
                    </Field>
                </FieldGroup>
            </form>
        </div>
    );
};
