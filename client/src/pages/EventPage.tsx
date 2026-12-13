import {
  Armchair,
  ArrowLeft,
  CalendarDays,
  CalendarPlus,
  Clock,
  MapPin,
  Share2,
  Sparkles,
  Tag,
  Ticket,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useParams } from 'react-router';
import { artFor, CATEGORY_META, cityOf, galleryFor } from '../art';
import { BookDialog } from '../components/BookDialog';
import { Button } from '../components/Button';
import { Countdown } from '../components/Countdown';
import { availability } from '../components/EventCard';
import { Gallery } from '../components/Gallery';
import { Poster } from '../components/Poster';
import { Rail } from '../components/Rail';
import { SaveButton } from '../components/SaveButton';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { Tile } from '../components/Tile';
import { formatMoney, formatTime } from '../format';
import { useNow, useResource } from '../hooks';
import { addToCalendar } from '../ics';
import { useRecent } from '../store';
import type { EventItem } from '../types';

const QUESTIONS = [
  ['Can I cancel?', 'Yes, from My Bookings, any time until the event starts. The seats go back on sale.'],
  ['Can the price change after I book?', 'No. What you pay is recorded with your booking.'],
  ['How do I get in?', 'Open the booking in My Bookings and show the ticket, on your phone or printed.'],
];

async function share(event: EventItem) {
  const url = window.location.href;
  if (navigator.share) {
    // Closing the share sheet rejects; that is not an error worth showing.
    await navigator.share({ title: event.name, url }).catch(() => {});
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success('Link copied');
  } catch {
    toast.error('Could not copy the link');
  }
}

export function EventPage() {
  const id = Number(useParams().id);
  const passed = useLocation().state as { event: EventItem; from?: string } | null;
  const { data, error, reload } = useResource<EventItem[]>('/api/events');
  const [booking, setBooking] = useState(false);
  const { visit } = useRecent();
  const heading = useRef<HTMLHeadingElement>(null);
  const now = useNow();
  // Before the list arrives, the event handed over by the tile lets its poster morph straight in.
  const handed = passed?.event.id === id ? passed.event : undefined;
  const event = data ? data.find((e) => e.id === id) : handed;
  const found = event !== undefined;

  useLayoutEffect(() => {
    window.scrollTo?.(0, 0);
  }, [id]);

  // Keyboard and screen-reader users land on the new page's title, not on a control that is gone.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [id, found]);

  useEffect(() => {
    if (found) visit(id);
  }, [id, found, visit]);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!event) {
    return data ? (
      <EmptyState title="Event not found">
        <Link to="/" className="btn btn-primary">
          Browse events
        </Link>
      </EmptyState>
    ) : (
      <SkeletonGrid count={3} />
    );
  }

  const { closed, label, seats } = availability(event, now);
  const { label: category, icon: Icon } = CATEGORY_META[event.category];
  const date = new Date(event.startsAt).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const facts = [
    [CalendarDays, 'Date', date],
    [Clock, 'Starts', formatTime(event.startsAt)],
    [MapPin, 'Venue', event.venue],
    [Armchair, 'Availability', seats.text],
    [Tag, 'Event code', event.code],
  ] as const;
  const others = (data ?? []).filter((e) => e.id !== id);
  const rows = [
    { from: 'similar', title: 'More like this', events: others.filter((e) => e.category === event.category) },
    {
      from: 'nearby',
      title: `Also in ${cityOf(event.venue)}`,
      events: others.filter((e) => cityOf(e.venue) === cityOf(event.venue)),
    },
  ];

  return (
    <>
      <Link to="/" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-fog hover:text-white">
        <ArrowLeft className="size-4" aria-hidden="true" /> All events
      </Link>

      <ViewTransition key={event.id} name={`${passed?.from ?? 'grid'}-${event.id}`} share="morph">
        <div className="relative overflow-hidden rounded-[2rem] border border-line">
          <Poster src={artFor(event, 1800)} className="parallax h-[clamp(18rem,56vh,34rem)]" />
          <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent" />
          <SaveButton id={event.id} name={event.name} className="absolute top-4 right-4" />
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-10">
            <span className="badge mb-3">
              <Icon className="size-3.5" aria-hidden="true" /> {category}
            </span>
            <h1
              ref={heading}
              tabIndex={-1}
              className="text-3xl leading-[1.05] font-extrabold tracking-tight break-words outline-none sm:text-6xl"
            >
              {event.name}
            </h1>
          </div>
        </div>
      </ViewTransition>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <Countdown to={event.startsAt} />
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => share(event)}>
            <Share2 className="size-4" aria-hidden="true" /> Share
          </Button>
          <Button variant="ghost" onClick={() => addToCalendar(event)}>
            <CalendarPlus className="size-4" aria-hidden="true" /> Add to calendar
          </Button>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
          >
            <MapPin className="size-4" aria-hidden="true" /> Directions
          </a>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <dl className="grid gap-3 sm:grid-cols-2 sm:[&>:last-child]:col-span-2 2xl:grid-cols-3">
            {facts.map(([FactIcon, term, value]) => (
              <div key={term} className="glass reveal flex items-center gap-4 rounded-2xl p-4">
                <span className="morph-blob grid size-12 shrink-0 place-items-center bg-brand/15 text-brand-ink">
                  <FactIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-fog">{term}</dt>
                  <dd className="font-bold break-words">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <h2 className="mt-8 mb-3 flex items-center gap-2 text-xl font-extrabold">
            <Sparkles className="size-5 text-brand-ink" aria-hidden="true" /> Good to know
          </h2>
          <div className="grid gap-2">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="faq glass rounded-2xl px-5">
                <summary className="cursor-pointer py-4 font-bold">{question}</summary>
                <p className="pb-4 text-fog">{answer}</p>
              </details>
            ))}
          </div>
        </div>

        <aside className="glass-strong rounded-3xl p-6 max-lg:fixed max-lg:inset-x-3 max-lg:bottom-24 max-lg:z-20 max-lg:flex max-lg:items-center max-lg:justify-between max-lg:gap-4 max-lg:bg-[#101011]/95 max-lg:p-4 lg:sticky lg:top-24">
          <div>
            <p className="text-xs text-fog max-lg:hidden">Per ticket</p>
            <p className="font-mono text-2xl font-semibold lg:text-4xl">{formatMoney(event.price)}</p>
            <p className={`text-xs font-bold lg:mt-1 lg:text-sm ${seats.tone}`}>{seats.text}</p>
          </div>
          <Button onClick={() => setBooking(true)} disabled={closed} className="min-h-12 max-lg:min-w-36 lg:mt-5 lg:w-full">
            <Ticket className="size-4" aria-hidden="true" /> {label}
          </Button>
          <p className="mt-3 text-center text-xs text-fog max-lg:hidden">The price is locked when you book.</p>
        </aside>
      </div>

      <Gallery key={event.id} photos={galleryFor(event)} title={`The ${category.toLowerCase()} mood`} />

      {rows.map(
        (row) =>
          row.events.length > 0 && (
            <Rail key={row.from} title={row.title}>
              {row.events.slice(0, 10).map((other) => (
                <Tile key={other.id} event={other} from={row.from} />
              ))}
            </Rail>
          ),
      )}

      {/* Keeps the last row clear of the booking bar on smaller screens. */}
      <div className="h-24 lg:hidden" />

      {booking && <BookDialog event={event} onClose={() => setBooking(false)} onChanged={reload} />}
    </>
  );
}
