import { Clock, MapPin } from 'lucide-react';
import { ViewTransition, type PointerEvent } from 'react';
import { Link } from 'react-router';
import { artFor, CATEGORY_META } from '../art';
import { formatMoney, formatTime } from '../format';
import type { EventItem } from '../types';
import { Button } from './Button';
import { Poster } from './Poster';
import { SaveButton } from './SaveButton';

/** What can be done with an event right now, and how to say how full it is. */
export function availability(event: EventItem, now: number) {
  const started = Date.parse(event.startsAt) <= now;
  const soldOut = event.seatsAvailable === 0;
  const seats = soldOut
    ? { text: 'No seats left', tone: 'text-brand-ink' }
    : event.seatsAvailable <= 15
      ? { text: `Only ${event.seatsAvailable} left`, tone: 'text-amber' }
      : { text: `${event.seatsAvailable} seats`, tone: 'text-mint' };
  return {
    closed: started || soldOut,
    label: started ? 'Started' : soldOut ? 'Sold out' : 'Book',
    seats,
  };
}

/** Where the pointer is on the card, for the glow and the slight tilt toward it. */
function follow(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  el.style.setProperty('--gx', `${x * 100}%`);
  el.style.setProperty('--gy', `${y * 100}%`);
  el.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 5}deg`);
}

function settle(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--rx');
  event.currentTarget.style.removeProperty('--ry');
}

export function EventCard({
  event,
  now,
  onBook,
  list,
}: {
  event: EventItem;
  now: number;
  onBook(): void;
  list?: boolean;
}) {
  const { closed, label, seats } = availability(event, now);
  const { label: category, icon: Icon } = CATEGORY_META[event.category];
  const date = new Date(event.startsAt);

  return (
    <article
      aria-label={event.name}
      onPointerMove={follow}
      onPointerLeave={settle}
      className={`card-glow glass group relative flex flex-col overflow-hidden rounded-3xl ${list ? 'sm:flex-row' : ''}`}
    >
      <ViewTransition name={`grid-${event.id}`} share="morph">
        <div className={`relative overflow-hidden ${list ? 'sm:w-72 sm:shrink-0' : ''}`}>
          <Poster
            lazy
            src={artFor(event)}
            className={`aspect-[16/11] transition-transform duration-700 group-hover:scale-110 ${list ? 'sm:aspect-auto sm:h-full' : ''}`}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
          <span className="badge absolute top-3 left-3">
            <Icon className="size-3.5" aria-hidden="true" /> {category}
          </span>
          <time
            dateTime={event.startsAt}
            className="absolute top-3 right-3 grid min-w-14 rounded-2xl bg-white px-2 py-1.5 text-center leading-none text-black"
          >
            <span className="font-mono text-xl font-bold">{date.getDate()}</span>
            <span className="text-[10px] font-extrabold uppercase">
              {date.toLocaleString('en-IN', { month: 'short' })}
            </span>
          </time>
          <span className={`badge absolute bottom-3 left-3 ${seats.tone}`}>{seats.text}</span>
          <SaveButton id={event.id} name={event.name} className="absolute right-3 bottom-3 z-10" />
        </div>
      </ViewTransition>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <h3 className="text-xl leading-tight font-extrabold tracking-tight break-words">
          {/* The link stretches over the whole card; the buttons sit above it. */}
          <Link
            to={`/events/${event.id}`}
            state={{ event, from: 'grid' }}
            className="after:absolute after:inset-0"
          >
            {event.name}
          </Link>
        </h3>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-fog">
          <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {event.venue}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-fog">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          {date.toLocaleString('en-IN', { weekday: 'short' })} · {formatTime(event.startsAt)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="font-mono text-xl font-semibold">{formatMoney(event.price)}</p>
          <Button onClick={onBook} disabled={closed} className="z-10 min-w-28">
            {label}
          </Button>
        </div>
      </div>
    </article>
  );
}
