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

export const CancelAppointmentDialog = ({ appointment, open, onOpenChange, onConfirm, isPending }) => {
    const doctorUser = appointment?.doctorId?.userId;
    const doctorName = [doctorUser?.firstName, doctorUser?.lastName].filter(Boolean).join(' ') || 'лікаря';
    const dateLabel = appointment?.startTime
        ? new Date(appointment.startTime).toLocaleString('uk-UA', {
              day: 'numeric',
              month: 'long',
              hour: '2-digit',
              minute: '2-digit',
          })
        : '';

    return (
        <AlertDialog
            open={open}
            onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Скасувати запис?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Ви впевнені, що хочете скасувати запис до {doctorName}
                        {dateLabel ? ` (${dateLabel})` : ''}? Звільнений час стане доступним іншим пацієнтам.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel
                        disabled={isPending}
                        className='h-11 text-base'>
                        Назад
                    </AlertDialogCancel>
                    <AlertDialogAction
                        disabled={isPending}
                        className='h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90 text-base'
                        onClick={e => {
                            e.preventDefault();
                            onConfirm?.(appointment);
                        }}>
                        {isPending ? 'Скасування...' : 'Так, скасувати'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
