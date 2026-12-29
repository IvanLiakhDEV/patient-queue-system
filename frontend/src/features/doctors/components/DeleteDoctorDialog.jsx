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
import { toast } from '@/components/ui/toast';
import { useDeleteDoctor } from '../hooks';

export const DeleteDoctorDialog = ({ doctor, onClose, onDeleted }) => {
    const { mutate, isPending, error } = useDeleteDoctor();
    const fullName = [doctor.userId?.firstName, doctor.userId?.lastName].filter(Boolean).join(' ');

    const handleDelete = event => {
        event.preventDefault();
        mutate(doctor._id, {
            onSuccess: () => {
                onClose();
                onDeleted();
                toast.add({ type: 'success', title: 'Лікаря видалено' });
            },
        });
    };

    return (
        <AlertDialog
            open
            onOpenChange={open => {
                if (!open && !isPending) onClose();
            }}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Видалити лікаря?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Профіль лікаря {fullName} (кабінет {doctor.cabinet}, поверх {doctor.floor}) та обліковий запис
                        буде видалено назавжди. Цю дію неможливо скасувати.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                {error && <FieldError className='text-xs'>{error.message}</FieldError>}
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Скасувати</AlertDialogCancel>
                    <AlertDialogAction
                        disabled={isPending}
                        className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                        onClick={handleDelete}>
                        {isPending ? 'Видалення...' : 'Видалити лікаря'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
