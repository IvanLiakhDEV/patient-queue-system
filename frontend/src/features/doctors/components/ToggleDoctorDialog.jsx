import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { FieldError } from '@/components/ui/field';
import { cn } from '@/lib/utils';

export const ToggleDoctorDialog = ({ doctor, open, onOpenChange, onConfirm, isPending, error }) => {
    const isActive = Boolean(doctor?.isActive);
    const fullName = [doctor?.userId?.firstName, doctor?.userId?.lastName].filter(Boolean).join(' ') || 'лікаря';
    const errorMessage = error?.response?.data?.message ?? error?.message;

    return (
        <AlertDialog
            open={open}
            onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{isActive ? 'Деактивувати лікаря?' : 'Активувати лікаря?'}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {isActive
                            ? `Ця дія призведе до деактивації лікаря (${fullName}) — він перестане відображатися у списку активних.`
                            : `Ця дія призведе до активації лікаря (${fullName}). Перевірте дані та розклад перед активацією.`}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {errorMessage && <FieldError className='text-xs'>{errorMessage}</FieldError>}

                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Скасувати</AlertDialogCancel>
                    <AlertDialogAction
                        disabled={isPending}
                        className={cn(isActive && 'bg-destructive text-destructive-foreground hover:bg-destructive/90')}
                        onClick={e => {
                            e.preventDefault();
                            onConfirm?.(doctor);
                        }}>
                        {isPending ? 'Збереження...' : 'Продовжити'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
