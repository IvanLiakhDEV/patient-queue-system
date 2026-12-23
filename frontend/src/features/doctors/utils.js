export const mapDoctorToValues = doctor => ({
    firstName: doctor?.userId?.firstName ?? '',
    lastName: doctor?.userId?.lastName ?? '',
    specialty: doctor?.specialty ?? '',
    cabinet: doctor?.cabinet ?? '',
    floor: doctor?.floor ?? '',
    appointmentDuration: doctor?.appointmentDuration ?? 30,
    schedule: (doctor?.schedule ?? []).map(day => ({
        dayOfWeek: Number(day.dayOfWeek),
        startTime: day.startTime ?? '09:00',
        endTime: day.endTime ?? '17:00',
    })),
});
