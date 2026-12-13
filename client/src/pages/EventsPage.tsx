import { useState, type ChangeEvent } from 'react';
import { BookDialog } from '../components/BookDialog';
import { Button } from '../components/Button';
import { EventCard } from '../components/EventCard';
import { Field, SelectField } from '../components/Field';
import { CardGridSkeleton, LoadError, Notice } from '../components/States';
import { useDebounced, useNow, useResource } from '../hooks';
import { CATEGORIES, type EventItem } from '../types';

const NO_FILTERS = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
type Filters = typeof NO_FILTERS;

/** The plain list when nothing is chosen, otherwise the search endpoint. */
function eventsPath(filters: Filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    // Dates are picked in the visitor's time zone, so send the instants that day covers there.
    if (key === 'from') params.set(key, new Date(`${value}T00:00:00`).toISOString());
    else if (key === 'to') params.set(key, new Date(`${value}T23:59:59.999`).toISOString());
    else params.set(key, value);
  }
  return params.size ? `/api/events/search?${params}` : '/api/events';
}

export function EventsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const { data: events, error, reload } = useResource<EventItem[]>(eventsPath(useDebounced(filters)));
  const [booking, setBooking] = useState<EventItem>();
  const now = useNow();

  const bind = (key: keyof Filters) => ({
    value: filters[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setFilters((current) => ({ ...current, [key]: e.target.value })),
  });

  return (
    <>
      <h1 className="mb-1 text-4xl font-extrabold sm:text-5xl">Upcoming events</h1>
      <p className="mb-6 text-fog">Find your night out and grab a seat before it goes.</p>

      <form
        role="search"
        aria-label="Filter events"
        onSubmit={(e) => e.preventDefault()}
        className="glass mb-8 grid grid-cols-2 gap-3 p-4 md:grid-cols-4"
      >
        <div className="col-span-2">
          <Field label="Search by name" type="search" placeholder="Try “jazz”" {...bind('name')} />
        </div>
        <Field label="Venue" {...bind('venue')} />
        <SelectField label="Category" {...bind('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </SelectField>
        <Field label="From" type="date" {...bind('from')} />
        <Field label="To" type="date" {...bind('to')} />
        <Field label="Min price" type="number" min={0} inputMode="decimal" {...bind('minPrice')} />
        <Field label="Max price" type="number" min={0} inputMode="decimal" {...bind('maxPrice')} />
        {Object.values(filters).some(Boolean) && (
          <Button
            variant="ghost"
            className="col-span-2 md:col-span-4"
            onClick={() => setFilters(NO_FILTERS)}
          >
            Clear filters
          </Button>
        )}
      </form>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !events ? (
        <CardGridSkeleton />
      ) : events.length === 0 ? (
        <Notice title="No events match">
          <p className="text-fog">Try a different name, date or price range.</p>
        </Notice>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              index={index}
              now={now}
              onBook={() => setBooking(event)}
            />
          ))}
        </div>
      )}

      {booking && (
        <BookDialog event={booking} onClose={() => setBooking(undefined)} onChanged={reload} />
      )}
    </>
  );
}
