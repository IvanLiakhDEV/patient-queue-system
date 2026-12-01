import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';

export function PasswordField({ error, ...props }) {
    const [visible, setVisible] = useState(false);

    return (
        <Field data-invalid={!!error}>
            <FieldLabel htmlFor='password'>Пароль</FieldLabel>
            <InputGroup>
                <InputGroupInput
                    id='password'
                    type={visible ? 'text' : 'password'}
                    autoComplete='new-password'
                    {...props}
                />
                <InputGroupAddon align='inline-end'>
                    <InputGroupButton
                        size='icon-xs'
                        aria-label={visible ? 'Сховати пароль' : 'Показати пароль'}
                        onClick={() => setVisible(v => !v)}>
                        {visible ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
            {error && <FieldError>{error.message}</FieldError>}
        </Field>
    );
}
