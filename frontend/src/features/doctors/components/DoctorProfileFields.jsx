import { Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox';
import { DOCTOR_SPECIALTIES } from '@/lib/constants';

export function FormField({ id, label, error, className = '', children }) {
    return (
        <div className={`space-y-1.5 ${className}`}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {error && <FieldError className='text-xs'>{error.message}</FieldError>}
        </div>
    );
}

export function DoctorProfileFields({ control, register, errors, showDivider = true }) {
    return (
        <>
            <FormField
                id='specialty'
                label='Спеціальність'
                error={errors.specialty}
                className={showDivider ? 'border-t pt-4' : ''}>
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
        </>
    );
}
