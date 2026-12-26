import cron from 'node-cron';
import { CLINIC_TIMEZONE } from '../config/clinic.js';
import { generateDailyTickets } from '../services/TicketService.js';

export const startDailyTicketsJob = () => {
    return cron.schedule(
        '5 0 * * *',
        async () => {
            try {
                const result = await generateDailyTickets();
                console.log(`[cron] Daily tickets generated for ${result.date}: +${result.createdCount}`);
            } catch (error) {
                console.error('[cron] Failed to generate daily tickets:', error);
            }
        },
        { timezone: CLINIC_TIMEZONE },
    );
};
