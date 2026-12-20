import { Calendar, ClipboardList, Stethoscope, Ticket, Users } from 'lucide-react';

export const NAV_ICONS = {
    '/doctors': Stethoscope,
    '/appointments': Calendar,
    '/ticket': Ticket,
    '/doctor/queue': ClipboardList,
    '/admin/doctors': Users,
};
export const DAY_LABELS = {
    0: 'Нд',
    1: 'Пн',
    2: 'Вт',
    3: 'Ср',
    4: 'Чт',
    5: 'Пт',
    6: 'Сб',
};
