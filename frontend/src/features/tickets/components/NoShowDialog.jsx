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

export const NoShowDialog = ({ ticket, disabled, isPending, onCancel, onConfirm }) => (
    <AlertDialog
        open
        onOpenChange={open => {
            if (!open && !isPending) onCancel();
        }}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Позначити неявку?</AlertDialogTitle>
                <AlertDialogDescription>
                    Для талона № {String(ticket.number).padStart(2, '0')} буде зафіксовано неявку.
                    Якщо в черзі є наступний пацієнт, система викличе його автоматично.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel disabled={isPending} className='h-11 text-base'>
                    Скасувати
                </AlertDialogCancel>
                <AlertDialogAction
                    disabled={disabled}
                    className='h-11 bg-destructive text-base text-destructive-foreground hover:bg-destructive/90'
                    onClick={event => {
                        event.preventDefault();
                        onConfirm();
                    }}>
                    {isPending ? 'Збереження...' : 'Позначити неявку'}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
);
