import { Key, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldError } from '@/components/ui/field';
import { handleGeneratePassword } from '@/lib/utils';
import { DAYS_OF_WEEK } from '@/lib/constants';
import { DoctorProfileFields, FormField } from './DoctorProfileFields';

export const DoctorForm = ({
    mode = 'create',
    open,
    handleOpenChange,
    onSubmit,
    errors,
    setValue,
    isPending,
    register,
    control,
    error,
    scheduleFields = [],
    onAddDay,
    onRemoveDay,
    scheduleError,
}) => {
    const isEdit = mode === 'edit';
    const apiErrorMessage = error?.response?.data?.message ?? error?.message;

    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}>
            <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
                <DialogHeader>
                    <DialogTitle className='text-xl font-semibold'>{isEdit ? 'Редагувати лікаря' : 'Додати лікаря'}</DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? 'Відредагуйте необхідні поля та натисніть «Зберегти зміни».'
                            : 'Заповніть дані облікового запису та кабінету. Після створення лікар з’явиться у списку.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={onSubmit}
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

                    {!isEdit && (
                        <>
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
                        </>
                    )}

                    <DoctorProfileFields
                        control={control}
                        register={register}
                        errors={errors}
                        showDivider={false}
                    />

                    <div className='space-y-3 border-t pt-4'>
                        <div className='flex items-center justify-between gap-2'>
                            <div>
                                <Label className='text-sm font-medium'>Розклад прийому</Label>
                                <p className='text-xs text-muted-foreground'>Додайте робочі дні та часові проміжки.</p>
                            </div>
                            <Button
                                type='button'
                                variant='outline'
                                size='sm'
                                className='gap-1.5'
                                onClick={onAddDay}
                                disabled={scheduleFields.length >= 7}>
                                <Plus className='size-4' />
                                <span>Додати день</span>
                            </Button>
                        </div>

                        {scheduleError && <FieldError className='text-xs'>{scheduleError}</FieldError>}

                        {scheduleFields.length === 0 ? (
                            <p className='rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground'>
                                Робочі дні ще не додано.
                            </p>
                        ) : (
                            <div className='space-y-2.5'>
                                {scheduleFields.map((field, index) => {
                                    const dayErrors = errors.schedule?.[index];

                                    return (
                                        <div
                                            key={field.id}
                                            className='grid items-start gap-2 rounded-xl border p-3 sm:grid-cols-[1.3fr_1fr_1fr_auto]'>
                                            <div className='space-y-1'>
                                                <Label
                                                    htmlFor={`schedule-day-${index}`}
                                                    className='text-xs'>
                                                    День
                                                </Label>
                                                <select
                                                    id={`schedule-day-${index}`}
                                                    className='flex h-9 w-full rounded-md border border-input bg-background px-2.5 text-sm'
                                                    {...register(`schedule.${index}.dayOfWeek`)}>
                                                    {DAYS_OF_WEEK.map(day => (
                                                        <option
                                                            key={day.value}
                                                            value={day.value}>
                                                            {day.label}
                                                        </option>
                                                    ))}
                                                </select>
                                                {dayErrors?.dayOfWeek && (
                                                    <FieldError className='text-xs'>{dayErrors.dayOfWeek.message}</FieldError>
                                                )}
                                            </div>

                                            <div className='space-y-1'>
                                                <Label
                                                    htmlFor={`schedule-start-${index}`}
                                                    className='text-xs'>
                                                    Початок
                                                </Label>
                                                <Input
                                                    id={`schedule-start-${index}`}
                                                    type='time'
                                                    {...register(`schedule.${index}.startTime`)}
                                                />
                                                {dayErrors?.startTime && (
                                                    <FieldError className='text-xs'>{dayErrors.startTime.message}</FieldError>
                                                )}
                                            </div>

                                            <div className='space-y-1'>
                                                <Label
                                                    htmlFor={`schedule-end-${index}`}
                                                    className='text-xs'>
                                                    Кінець
                                                </Label>
                                                <Input
                                                    id={`schedule-end-${index}`}
                                                    type='time'
                                                    {...register(`schedule.${index}.endTime`)}
                                                />
                                                {dayErrors?.endTime && (
                                                    <FieldError className='text-xs'>{dayErrors.endTime.message}</FieldError>
                                                )}
                                            </div>

                                            <div className='pt-6'>
                                                <Button
                                                    type='button'
                                                    variant='ghost'
                                                    size='icon'
                                                    className='size-9 text-destructive hover:text-destructive'
                                                    aria-label='Видалити день'
                                                    onClick={() => onRemoveDay?.(index)}>
                                                    <Trash2 className='size-4' />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {apiErrorMessage && <FieldError className='text-xs'>{apiErrorMessage}</FieldError>}

                    <DialogFooter>
                        <DialogClose
                            render={
                                <Button
                                    type='button'
                                    variant='outline'
                                    disabled={isPending}>
                                    Скасувати
                                </Button>
                            }
                        />
                        <Button
                            type='submit'
                            disabled={isPending}>
                            {isPending ? 'Збереження...' : isEdit ? 'Зберегти зміни' : 'Створити'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
