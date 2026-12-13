import { Flame, History, LayoutGrid, List, PartyPopper, Sparkles, Wallet } from 'lucide-react';
import { useState, ViewTransition } from 'react';
import { cityOf } from '../art';
import { BookDialog } from '../components/BookDialog';
import { CategoryPicker } from '../components/CategoryPicker';
import { CityCards } from '../components/CityCards';
import { EventCard } from '../components/EventCard';
import { FilterBar, type Sort } from '../components/FilterBar';
import { MorphText } from '../components/MorphText';
import { Rail } from '../components/Rail';
import { Spotlight } from '../components/Spotlight';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { Tile } from '../components/Tile';
import { searchPath, useBrowse } from '../filters';
import { useDebounced, useNow, useResource } from '../hooks';
import { useSession } from '../session';
import { useRecent, useViewMode } from '../store';
import type { EventItem } from '../types';

const ORDER: Record<Sort, (a: EventItem, b: EventItem) => number> = {
  soonest: (a, b) => a.startsAt.localeCompare(b.startsAt),
  cheapest: (a, b) => a.price - b.price,
  priciest: (a, b) => b.price - a.price,
};

const WEEK = 7 * 24 * 60 * 60 * 1000;

export function EventsPage() {
  const { session } = useSession();
  const { filters, pick } = useBrowse();
  const [sort, setSort] = useState<Sort>('soonest');
  const [booking, setBooking] = useState<EventItem>();
  const [view, setView] = useViewMode();
  const recent = useRecent();
  const now = useNow();

  const path = searchPath(useDebounced(filters));
  const filtering = path !== '/api/events';
  // Every upcoming event feeds the banner, rows and city cards, whatever is filtered.
  const all = useResource<EventItem[]>('/api/events');
  const matches = useResource<EventItem[]>(filtering ? path : undefined);
  const error = all.error ?? (filtering ? matches.error : undefined);
  const results = filtering ? (matches.data ?? all.data) : all.data;
  const events = results && [...results].sort(ORDER[sort]);

  const upcoming = (all.data ?? []).filter((e) => Date.parse(e.startsAt) > now);
  const cities = [...new Set(upcoming.map((e) => cityOf(e.venue)))].sort();
  // Choosing a city narrows the whole page to it, not only the grid.
  const inCity = cities.includes(filters.venue)
    ? upcoming.filter((e) => cityOf(e.venue) === filters.venue)
    : upcoming;
  // The rows are for browsing; once someone is narrowing things down they get out of the way.
  const browsing = !Object.entries(filters).some(([key, value]) => key !== 'venue' && value);

  const bookable = inCity.filter((e) => e.seatsAvailable > 0);
  const rows = [
    {
      from: 'selling',
      title: 'Selling fast',
      icon: <Flame aria-hidden="true" />,
      events: bookable.filter((e) => e.seatsAvailable <= 100),
    },
    {
      from: 'week',
      title: 'This week',
      icon: <PartyPopper aria-hidden="true" />,
      events: inCity.filter((e) => Date.parse(e.startsAt) - now <= WEEK),
    },
    {
      from: 'budget',
      title: 'Free and under ₹500',
      icon: <Wallet aria-hidden="true" />,
      events: bookable.filter((e) => e.price <= 500),
    },
    {
      from: 'recent',
      title: 'Recently viewed',
      icon: <History aria-hidden="true" />,
      events: recent.ids.flatMap((id) => upcoming.filter((e) => e.id === id)),
    },
  ];

  const reload = () => {
    all.reload();
    matches.reload();
  };

  return (
    <>
      {bookable.length > 0 && <Spotlight key={filters.venue} events={bookable.slice(0, 5)} />}

      <h1 className="mb-5 text-2xl font-extrabold tracking-tight sm:text-4xl">
        Hi {session!.user.name.split(' ')[0]}, what do you want to book?{' '}
        <MorphText words={['Concerts', 'Matches', 'Plays', 'Summits']} className="text-brand-ink" />
      </h1>
      <CategoryPicker selected={filters.category} events={inCity} onSelect={(category) => pick({ category })} />

      {browsing &&
        rows.map(
          (row) =>
            row.events.length > 0 && (
              <Rail key={row.from} title={row.title} icon={row.icon}>
                {row.events.slice(0, 12).map((event) => (
                  <Tile key={event.id} event={event} from={row.from} />
                ))}
              </Rail>
            ),
        )}

      {browsing && cities.length > 1 && (
        <Rail title="Explore by city" icon={<Sparkles aria-hidden="true" />} wide>
          <CityCards events={upcoming} selected={filters.venue} onSelect={(venue) => pick({ venue })} />
        </Rail>
      )}

      <div className="mt-12 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-3 text-2xl font-extrabold tracking-tight">
          {filtering ? 'Results' : 'Upcoming events'}
          {events && <span className="font-mono text-sm text-fog">{events.length}</span>}
        </h2>
        <div role="group" aria-label="Layout" className="flex gap-2">
          {(
            [
              ['grid', LayoutGrid],
              ['list', List],
            ] as const
          ).map(([mode, Icon]) => (
            <button
              key={mode}
              type="button"
              aria-label={`${mode === 'grid' ? 'Grid' : 'List'} view`}
              aria-pressed={view === mode}
              onClick={() => setView(mode)}
              className="chip grid size-11 place-items-center !p-0"
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <FilterBar cities={cities} sort={sort} onSort={setSort} />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !events ? (
        <SkeletonGrid />
      ) : events.length === 0 ? (
        <EmptyState title="No events match">
          <p className="text-fog">Try a different name, date or price range.</p>
        </EmptyState>
      ) : (
        <div className={view === 'list' ? 'grid gap-4 xl:grid-cols-2' : 'card-grid'}>
          {events.map((event) => (
            <ViewTransition key={event.id}>
              <div className="reveal grid">
                <EventCard event={event} now={now} list={view === 'list'} onBook={() => setBooking(event)} />
              </div>
            </ViewTransition>
          ))}
        </div>
      )}

      {booking && <BookDialog event={booking} onClose={() => setBooking(undefined)} onChanged={reload} />}
    </>
  );
}
