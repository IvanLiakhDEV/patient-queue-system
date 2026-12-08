import { Loader2Icon } from 'lucide-react';

export const FullPageSpinner = () => {
    return (
        <div
            className='flex min-h-dvh items-center justify-center'
            role='status'
            aria-label='Завантаження'>
            <Loader2Icon className='size-8 animate-spin text-muted-foreground' />
        </div>
    );
};
