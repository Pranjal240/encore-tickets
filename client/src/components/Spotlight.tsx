import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { artFor, CATEGORY_META } from '../art';
import { formatDateTime, formatMoney } from '../format';
import type { EventItem } from '../types';
import { Poster } from './Poster';

/** Featured events that melt into one another; holds still while pointed at or focused. */
export function Spotlight({ events }: { events: EventItem[] }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const current = events[index % events.length]!;

  useEffect(() => {
    if (held || events.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % events.length), 5000);
    return () => clearTimeout(timer);
  }, [index, held, events.length]);

  return (
    <section
      aria-label="Featured events"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="relative isolate mb-10 flex min-h-[clamp(24rem,68vh,40rem)] items-end overflow-hidden rounded-[2rem] border border-line bg-panel"
    >
      {events.map((event) => (
        <img
          key={event.id}
          src={artFor(event, 1800)}
          alt=""
          onError={(e) => (e.currentTarget.style.display = 'none')}
          className={`absolute inset-0 -z-10 size-full object-cover transition-[opacity,filter,scale] duration-1000 ${
            event.id === current.id ? 'kenburns' : 'scale-110 opacity-0 blur-xl'
          }`}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/95 via-black/50 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 to-transparent" />

      <div key={current.id} className="morph-in max-w-2xl p-6 pb-16 sm:p-12">
        <p className="eyebrow mb-3">Featured · {CATEGORY_META[current.category].label}</p>
        <p className="text-4xl leading-[1.03] font-extrabold tracking-tight text-balance sm:text-6xl">
          {current.name}
        </p>
        <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
          <CalendarDays className="size-4" aria-hidden="true" /> {formatDateTime(current.startsAt)}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-white/80">
          <MapPin className="size-4" aria-hidden="true" /> {current.venue}
        </p>
        <Link to={`/events/${current.id}`} state={{ event: current }} className="btn btn-primary mt-6">
          Get tickets · {formatMoney(current.price)} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="absolute right-4 bottom-3 flex items-end gap-1 lg:right-8 lg:bottom-8 lg:gap-3">
        {events.map((event, i) => (
          <button
            key={event.id}
            type="button"
            aria-label={`Show featured event ${i + 1}: ${event.name}`}
            aria-current={event.id === current.id}
            onClick={() => setIndex(i)}
            className="group grid min-h-8 min-w-8 cursor-pointer place-items-center"
          >
            <span className="h-2 w-2 rounded-full bg-white/40 transition-all group-aria-[current=true]:w-6 group-aria-[current=true]:bg-white lg:hidden" />
            <Poster
              src={artFor(event, 200)}
              className="hidden h-24 w-20 rounded-2xl border-2 border-transparent opacity-60 transition-all duration-500 group-hover:opacity-100 group-aria-[current=true]:h-32 group-aria-[current=true]:w-24 group-aria-[current=true]:border-white group-aria-[current=true]:opacity-100 lg:block"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
