import { DAY_LABELS } from './constants';

export { cn } from 'cn';

export const formatWorkingDays = schedule => {
    if (!Array.isArray(schedule) || schedule.length === 0) return '-';
    const uniqueDays = [...new Set(schedule.map(slot => slot.dayOfWeek))].sort((a, b) => a - b);
    return uniqueDays.map(day => DAY_LABELS[day] ?? day).join(', ');
};
