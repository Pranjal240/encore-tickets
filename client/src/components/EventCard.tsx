import { formatMoney, formatTime } from '../format';
import type { EventItem } from '../types';
import { Button } from './Button';

function seatsBadge(seats: number) {
  if (seats === 0) return { text: 'No seats left', tone: 'text-brand-ink' };
  if (seats <= 15) return { text: `Only ${seats} left`, tone: 'text-amber' };
  return { text: `${seats} seats`, tone: 'text-mint' };
}

export function EventCard({
  event,
  now,
  onBook,
}: {
  event: EventItem;
  now: number;
  onBook(): void;
}) {
  const started = Date.parse(event.startsAt) <= now;
  const soldOut = event.seatsAvailable === 0;
  const seats = seatsBadge(event.seatsAvailable);
  const date = new Date(event.startsAt);

  return (
    <article
      aria-label={event.name}
      className="glass flex flex-col rounded-[22px] p-5 transition-colors duration-300 hover:border-brand/60 hover:bg-white/[0.08] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-xs font-semibold text-fog">{event.code}</span>
        <span className="eyebrow">{event.category}</span>
      </div>

      <time dateTime={event.startsAt} className="my-7 flex items-end gap-3">
        <span className="font-mono text-6xl leading-none font-semibold tracking-tighter">
          {String(date.getDate()).padStart(2, '0')}
        </span>
        <span className="pb-0.5 text-xs leading-snug font-bold text-fog uppercase">
          {date.toLocaleString('en-IN', { month: 'short', year: 'numeric' })}
          <br />
          {date.toLocaleString('en-IN', { weekday: 'short' })} · {formatTime(event.startsAt)}
        </span>
      </time>

      <div className="flex-1">
        <h2 className="text-2xl leading-tight font-extrabold tracking-tight break-words">{event.name}</h2>
        <p className="mt-1.5 text-sm text-fog">{event.venue}</p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="font-mono text-xl font-semibold">{formatMoney(event.price)}</p>
          <p className={`text-xs font-bold ${seats.tone}`}>{seats.text}</p>
        </div>
        <Button onClick={onBook} disabled={started || soldOut} className="min-w-28">
          {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
        </Button>
      </div>
    </article>
  );
}
