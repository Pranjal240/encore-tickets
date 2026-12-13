import { ViewTransition } from 'react';
import { Link } from 'react-router';
import { artFor } from '../art';
import { formatMoney } from '../format';
import type { EventItem } from '../types';
import { Poster } from './Poster';

/**
 * A portrait poster that opens its event. `from` names the row it sits in, so the same event can
 * appear in several rows and still morph from the one that was tapped.
 */
export function Tile({ event, from }: { event: EventItem; from: string }) {
  return (
    <Link to={`/events/${event.id}`} state={{ event, from }} className="group block">
      <ViewTransition name={`${from}-${event.id}`} share="morph">
        <div className="tile relative overflow-hidden rounded-3xl border border-line">
          <Poster
            lazy
            src={artFor(event, 500)}
            className="aspect-[3/4] transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/10 to-transparent" />
          <span className="badge absolute top-3 left-3">
            {new Date(event.startsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
          <span className="absolute inset-x-0 bottom-0 p-4">
            <span className="block leading-tight font-extrabold">{event.name}</span>
            <span className="mt-1 block truncate text-xs text-white/70">{event.venue}</span>
            <span className="mt-1 block font-mono text-sm font-semibold">{formatMoney(event.price)}</span>
          </span>
        </div>
      </ViewTransition>
    </Link>
  );
}
