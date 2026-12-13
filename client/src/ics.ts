import type { EventItem } from './types';

type Dated = Pick<EventItem, 'id' | 'name' | 'venue' | 'startsAt'>;

const stamp = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
/** RFC 5545 text: backslash, semicolon, comma and line breaks are escaped. */
const text = (value: string) => value.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** A calendar entry for the event, two hours long since events carry no end time. */
export function calendarFile(event: Dated, now = new Date()) {
  const start = new Date(event.startsAt);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Encore//Tickets//EN',
    'BEGIN:VEVENT',
    `UID:event-${event.id}@encore`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + 2 * 3_600_000))}`,
    `SUMMARY:${text(event.name)}`,
    `LOCATION:${text(event.venue)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function addToCalendar(event: Dated) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([calendarFile(event)], { type: 'text/calendar' }));
  link.download = `${event.name.replace(/[^\w-]+/g, '-')}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}
