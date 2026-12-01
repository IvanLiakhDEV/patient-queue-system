import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';

export function PasswordField() {
    const [visible, setVisible] = useState(false);

    return (
        <Field>
            <FieldLabel htmlFor='password'>Пароль</FieldLabel>
            <InputGroup>
                <InputGroupInput
                    id='password'
                    type={visible ? 'text' : 'password'}
                    autoComplete='new-password'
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
            <FieldError>{}</FieldError>
        </Field>
    );
}
