import { DoseSchedule, Medication, UserProfile } from '../types';

/**
 * Generates an iCalendar (.ics) file with native VALARM reminder triggers.
 * When imported into Android (Google Calendar / Samsung Calendar) or iPhone (Apple Calendar),
 * the phone's native operating system will ring and show lock-screen alarms independently of browser state.
 */
export function generateCalendarIcs(
  medications: Medication[],
  schedules: DoseSchedule[],
  profiles: UserProfile[]
): string {
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MedLog//Pengingat Obat Keluarga//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Jadwal Obat MedLog',
    'X-WR-TIMEZONE:Asia/Jakarta',
  ];

  const now = new Date();
  const dtStamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  schedules.forEach((sch) => {
    const med = medications.find((m) => m.id === sch.medicationId);
    if (!med || !med.isActive) return;

    const profile = profiles.find((p) => p.id === med.profileId);
    const profilePrefix = profile ? `[${profile.name}] ` : '';

    sch.times.forEach((timeStr, idx) => {
      const [hStr, mStr] = timeStr.split(':');
      const hours = parseInt(hStr, 10);
      const minutes = parseInt(mStr, 10);

      const eventUid = `medlog-${sch.id}-${idx}-${timeStr.replace(':', '')}@medlog.app`;
      
      const startYear = now.getFullYear();
      const startMonth = String(now.getMonth() + 1).padStart(2, '0');
      const startDay = String(now.getDate()).padStart(2, '0');
      
      const dtStart = `${startYear}${startMonth}${startDay}T${String(hours).padStart(2, '0')}${String(minutes).padStart(2, '0')}00`;
      
      // 15 min duration
      const endMin = (minutes + 15) % 60;
      const endHour = (hours + Math.floor((minutes + 15) / 60)) % 24;
      const dtEnd = `${startYear}${startMonth}${startDay}T${String(endHour).padStart(2, '0')}${String(endMin).padStart(2, '0')}00`;

      icsLines.push(
        'BEGIN:VEVENT',
        `UID:${eventUid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:Waktunya Minum Obat: ${profilePrefix}${med.name}`,
        `DESCRIPTION:Dosis: ${sch.doseQuantity}x (${med.dosage})\\nPetunjuk: ${med.instructions || 'Sesuai anjuran'}\\nIndikasi: ${med.indication || '-'}`,
        'RRULE:FREQ=DAILY',
        'BEGIN:VALARM',
        'TRIGGER:-PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:Waktunya minum obat ${med.name}!`,
        'END:VALARM',
        'END:VEVENT'
      );
    });
  });

  icsLines.push('END:VCALENDAR');
  return icsLines.join('\r\n');
}

export function downloadCalendarIcs(
  medications: Medication[],
  schedules: DoseSchedule[],
  profiles: UserProfile[]
) {
  const content = generateCalendarIcs(medications, schedules, profiles);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Alarm-Jadwal-Obat-MedLog.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
