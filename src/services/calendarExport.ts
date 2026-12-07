/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TimelineTask, CoupleInfo, RundownItem } from '../types/wedding';

/**
 * Format tanggal ICS sebagai WAKTU LOKAL MENGAMBANG (floating, tanpa akhiran Z).
 * Alasan: semua jam di aplikasi ini adalah jam lokal (WIB, tempat acara di Bandung).
 * Versi lama menulis 'Z' (UTC) sehingga kalender yang mengimpor akan menggeser
 * acara 7 jam lebih awal (09:00 WIB dibaca 09:00 UTC = 16:00 WIB).
 */
function formatIcsDate(dateStr: string, timeStr = '090000'): string {
  // dateStr is expected as YYYY-MM-DD
  const cleanDate = dateStr.replace(/-/g, '');
  return `${cleanDate}T${timeStr}`;
}

/** Ubah "HH:MM" menjadi menit sejak tengah malam. */
function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map((s) => parseInt(s, 10) || 0);
  return h * 60 + m;
}

/** Format menit-sejak-tengah-malam + tanggal dasar menjadi "YYYYMMDDTHHMMSS" (floating). */
function minutesToIcs(dateStr: string, totalMinutes: number): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const dayOffset = Math.floor(totalMinutes / 1440);
  const mins = ((totalMinutes % 1440) + 1440) % 1440;
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  // Geser tanggal bila melewati tengah malam (mis. rundown 23:30 + 1 jam).
  const base = new Date(
    parseInt(cleanDate.slice(0, 4), 10),
    parseInt(cleanDate.slice(4, 6), 10) - 1,
    parseInt(cleanDate.slice(6, 8), 10) + dayOffset
  );
  const y = base.getFullYear();
  const mo = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}${mo}${d}T${hh}${mm}00`;
}

export function generateSingleTaskIcs(task: TimelineTask, couple: CoupleInfo): string {
  const startDate = formatIcsDate(task.dueDate, '090000');
  const endDate = formatIcsDate(task.dueDate, '110000');
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bismillah Nikah//Wedding Planner Calendar//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:wedding-task-${task.id}@bismillahnika.app`,
    `DTSTAMP:${now}`,
    `DTSTART:${startDate}`,
    `DTEND:${endDate}`,
    `SUMMARY:💍 [Nikah ${couple.groomName} & ${couple.brideName}] ${task.title}`,
    `DESCRIPTION:${task.description.replace(/\n/g, '\\n')} (PIC: ${task.assignedTo})`,
    task.location ? `LOCATION:${task.location.replace(/\n/g, ' ')}` : '',
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Pengingat Tugas Pernikahan Mendekati Tenggat Waktu',
    `TRIGGER:-P${task.reminderDaysBefore || 3}D`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');
}

export function generateAllTasksIcs(tasks: TimelineTask[], couple: CoupleInfo): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const events = tasks.map((task) => {
    const startDate = formatIcsDate(task.dueDate, '090000');
    const endDate = formatIcsDate(task.dueDate, '110000');
    return [
      'BEGIN:VEVENT',
      `UID:wedding-task-${task.id}@bismillahnika.app`,
      `DTSTAMP:${now}`,
      `DTSTART:${startDate}`,
      `DTEND:${endDate}`,
      `SUMMARY:💍 [Nikah ${couple.groomName} & ${couple.brideName}] ${task.title}`,
      `DESCRIPTION:${task.description.replace(/\n/g, '\\n')} (PIC: ${task.assignedTo})`,
      task.location ? `LOCATION:${task.location.replace(/\n/g, ' ')}` : '',
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Pengingat Tugas Pernikahan',
      `TRIGGER:-P${task.reminderDaysBefore || 3}D`,
      'END:VALARM',
      'END:VEVENT',
    ].filter(Boolean).join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bismillah Nikah//Wedding Planner Timeline//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function generateRundownIcs(rundown: RundownItem[], couple: CoupleInfo): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const weddingDay = couple.weddingDate;

  const events = rundown.map((item, idx) => {
    // Parse time like "08:00 - 09:15" — pakai waktu MULAI, durasi default 60 menit.
    // (Versi lama memakai parseInt("0430") + 100 = 530 → "530000", jam 53 yang tidak valid.)
    const [startRaw, endRaw] = item.time.split('-').map((s) => s.trim());
    const startMinutes = timeToMinutes(startRaw || '08:00');
    const endMinutes = endRaw ? timeToMinutes(endRaw) : startMinutes + 60;
    const startDate = minutesToIcs(weddingDay, startMinutes);
    const endDate = minutesToIcs(weddingDay, endMinutes > startMinutes ? endMinutes : startMinutes + 60);

    return [
      'BEGIN:VEVENT',
      `UID:wedding-rundown-${item.id || idx}@bismillahnika.app`,
      `DTSTAMP:${now}`,
      `DTSTART:${startDate}`,
      `DTEND:${endDate}`,
      `SUMMARY:✨ [Hari-H ${couple.groomName} & ${couple.brideName}] ${item.activity}`,
      `DESCRIPTION:${item.notes.replace(/\n/g, '\\n')} | PIC: ${item.pic}`,
      `LOCATION:${item.location || couple.weddingVenue}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
    ].filter(Boolean).join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bismillah Nikah//Wedding Planner Rundown//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadIcsFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.ics') ? filename : `${filename}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Ubah jam lokal "YYYY-MM-DD + HH:MM" menjadi stamp UTC "YYYYMMDDTHHMMSSZ" untuk Google Calendar. */
function localToUtcStamp(dateStr: string, timeStr: string): string {
  const [y, mo, d] = dateStr.split('-').map((s) => parseInt(s, 10));
  const [h, mi] = timeStr.split(':').map((s) => parseInt(s, 10));
  const local = new Date(y, (mo || 1) - 1, d || 1, h || 0, mi || 0, 0);
  return local.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function getGoogleCalendarLink(
  title: string,
  details: string,
  dateStr: string, // YYYY-MM-DD
  location?: string
): string {
  // Jam 09:00–11:00 waktu lokal dikonversi ke UTC dengan benar (versi lama
  // menulis 09:00Z begitu saja — 7 jam lebih awal dari maksud sebenarnya).
  const start = localToUtcStamp(dateStr, '09:00');
  const end = localToUtcStamp(dateStr, '11:00');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details: details,
    location: location || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
