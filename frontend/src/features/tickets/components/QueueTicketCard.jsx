import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statuses = {
    called: { label: 'Викликано', color: 'bg-signal text-foreground' },
    waiting: { label: 'Очікує', color: 'bg-secondary text-status-waiting' },
    completed: { label: 'Завершено', color: 'bg-secondary text-muted-foreground' },
    no_show: { label: 'Неявка', color: 'bg-secondary text-status-no-show' },
};

export const QueueTicketCard = ({ ticket, children }) => {
    const current = ticket.status === 'called';
    const status = statuses[ticket.status];
    const name = [ticket.patient?.firstName, ticket.patient?.lastName].filter(Boolean).join(' ');
    const time = ticket.startTime && new Date(ticket.startTime).toLocaleTimeString('uk-UA', {
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <article
            className={cn(
                'rounded-xl border bg-card shadow-xs',
                current ? 'border-signal p-5 ring-2 ring-signal/40 sm:p-6' : 'border-border p-4',
            )}>
            <div className='grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 sm:grid-cols-[7rem_1fr_auto]'>
                <span className={cn('font-bold tracking-tight tabular-nums', current ? 'text-4xl' : 'text-xl')}>
                    № {String(ticket.number).padStart(2, '0')}
                </span>
                <div className='col-span-2 min-w-0 sm:col-span-1'>
                    <p className='wrap-anywhere text-lg font-semibold text-foreground'>{name || 'Пацієнт'}</p>
                    {time && (
                        <p className='flex items-center gap-2 text-muted-foreground'>
                            <Clock className='size-4' />
                            {time}
                        </p>
                    )}
                </div>
                <Badge className={cn('col-start-2 row-start-1 justify-self-end px-3 py-1 text-sm sm:col-start-3', status.color)}>
                    {status.label}
                </Badge>
            </div>
            {children}
        </article>
    );
};
