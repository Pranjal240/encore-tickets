import { CalendarDays, MapPin } from 'lucide-react';
import type { CSSProperties } from 'react';
import { formatDateTime, formatMoney } from '../format';
import type { EventItem } from '../types';
import { Button } from './Button';

function availability(seats: number) {
  if (seats === 0) return { text: 'No seats left', tone: 'text-brand-ink' };
  if (seats <= 15) return { text: `Only ${seats} left`, tone: 'text-amber' };
  return { text: `${seats} seats`, tone: 'text-mint' };
}

export function EventCard({
  event,
  now,
  index,
  onBook,
}: {
  event: EventItem;
  now: number;
  index: number;
  onBook(): void;
}) {
  const started = Date.parse(event.startsAt) <= now;
  const soldOut = event.seatsAvailable === 0;
  const seats = availability(event.seatsAvailable);

  return (
    <article
      aria-label={event.name}
      className="glass lift rise flex flex-col"
      style={{ '--i': index } as CSSProperties}
    >
      <div className="flex-1 p-5">
        <div className="mb-3 flex items-center justify-between gap-2 text-xs font-bold tracking-widest uppercase">
          <span className="rounded-full bg-brand/15 px-3 py-1 text-brand-ink">{event.category}</span>
          <span className="truncate text-fog">{event.code}</span>
        </div>
        <h3 className="mb-3 text-2xl leading-tight font-extrabold break-words">{event.name}</h3>
        <p className="mb-1.5 flex items-center gap-2 text-sm text-fog">
          <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
          <time dateTime={event.startsAt}>{formatDateTime(event.startsAt)}</time>
        </p>
        <p className="flex items-center gap-2 text-sm text-fog">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {event.venue}
        </p>
      </div>
      <div className="perforation mx-0.5 flex items-center justify-between gap-3 p-5">
        <div>
          <p className="font-display text-2xl font-extrabold tabular-nums">{formatMoney(event.price)}</p>
          <p className={`text-xs font-semibold ${seats.tone}`}>{seats.text}</p>
        </div>
        <Button onClick={onBook} disabled={started || soldOut} className="min-w-28">
          {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
        </Button>
      </div>
    </article>
  );
}
