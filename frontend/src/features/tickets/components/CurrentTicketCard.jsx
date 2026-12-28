import { BellRing, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QueueTicketCard } from './QueueTicketCard';

export const CurrentTicketCard = ({ ticket, next, disabled, onCall, onComplete, onNoShow }) => (
    <section className='space-y-3'>
        <h2 className='text-lg font-semibold'>Поточний пацієнт</h2>
        {ticket ? (
            <QueueTicketCard ticket={ticket}>
                <div className='mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row'>
                    <Button className='h-11 px-5 text-base' disabled={disabled} onClick={onComplete}>
                        <Check />
                        Завершити прийом
                    </Button>
                    <Button variant='outline' className='h-11 px-5 text-base' disabled={disabled} onClick={onNoShow}>
                        Неявка
                    </Button>
                </div>
            </QueueTicketCard>
        ) : (
            <div className='flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-lg font-medium'>Наступний талон — № {String(next.number).padStart(2, '0')}</p>
                <Button className='h-11 px-5 text-base' disabled={disabled} onClick={onCall}>
                    <BellRing />
                    Викликати наступного
                </Button>
            </div>
        )}
    </section>
);
