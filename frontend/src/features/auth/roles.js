export const ROLES = {
    PATIENT: 'patient',
    DOCTOR: 'doctor',
    ADMIN: 'admin',
};

export const ROLE_LABELS = {
    patient: 'Пацієнт',
    doctor: 'Лікар',
    admin: 'Адміністратор',
};

const HOME_PATHS = {
    patient: '/doctors',
    doctor: '/doctor/queue',
    admin: '/admin/doctors',
};

export const getHomePath = role => HOME_PATHS[role] ?? '/';

export const NAV_ITEMS = {
    patient: [
        { to: '/doctors', label: 'Лікарі' },
        { to: '/appointments', label: 'Мої записи' },
        { to: '/ticket', label: 'Мій талон' },
    ],
    doctor: [{ to: '/doctor/queue', label: 'Черга' }],
    admin: [{ to: '/admin/doctors', label: 'Лікарі' }],
};
