/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TimelineTask, CoupleInfo, RundownItem } from '../types/wedding';

function formatIcsDate(dateStr: string, timeStr = '090000'): string {
  // dateStr is expected as YYYY-MM-DD
  const cleanDate = dateStr.replace(/-/g, '');
  return `${cleanDate}T${timeStr}Z`;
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
    // Parse time like "08:00 - 09:15"
    const [startRaw] = item.time.split('-').map(s => s.trim());
    const startHourMin = startRaw ? startRaw.replace(':', '') : '0800';
    const startDate = formatIcsDate(weddingDay, `${startHourMin.padEnd(4, '0')}00`);
    const endDate = formatIcsDate(weddingDay, `${(parseInt(startHourMin) + 100).toString().padEnd(4, '0')}00`);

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

export function getGoogleCalendarLink(
  title: string,
  details: string,
  dateStr: string, // YYYY-MM-DD
  location?: string
): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const start = `${cleanDate}T090000Z`;
  const end = `${cleanDate}T110000Z`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details: details,
    location: location || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
