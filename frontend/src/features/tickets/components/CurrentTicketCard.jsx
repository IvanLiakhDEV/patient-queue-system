import { QueueTicketCard } from './QueueTicketCard';

export const CurrentTicketCard = ({ ticket, next }) => (
    <section className='space-y-3'>
        <h2 className='text-lg font-semibold'>Поточний пацієнт</h2>
        {ticket ? (
            <QueueTicketCard ticket={ticket} />
        ) : (
            <div className='flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-lg font-medium'>Наступний талон — № {String(next.number).padStart(2, '0')}</p>
            </div>
        )}
    </section>
);
