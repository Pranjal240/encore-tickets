import { useState } from 'react';
import { BookDialog } from '../components/BookDialog';
import { Button } from '../components/Button';
import { EventCard } from '../components/EventCard';
import { Field, SelectField } from '../components/Field';
import { PageTitle } from '../components/PageTitle';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { useDebounced, useNow, useResource } from '../hooks';
import { CATEGORIES, type EventItem } from '../types';

const EMPTY = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

function buildPath(filters: typeof EMPTY) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    // Dates in the filter bar mean whole local days, converted to UTC for the API.
    if (key === 'from') query.set(key, new Date(`${value}T00:00:00`).toISOString());
    else if (key === 'to') query.set(key, new Date(`${value}T23:59:59.999`).toISOString());
    else query.set(key, value);
  }
  return query.size ? `/api/events/search?${query}` : '/api/events';
}

export function EventsPage() {
  const [filters, setFilters] = useState(EMPTY);
  const { data: events, error, reload } = useResource<EventItem[]>(buildPath(useDebounced(filters)));
  const [booking, setBooking] = useState<EventItem>();
  const now = useNow();

  const bind = (key: keyof typeof EMPTY) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => setFilters((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <>
      <PageTitle number="01" label="Events" title="Upcoming events">
        Search by name, venue, category, date or price.
      </PageTitle>

      <form
        role="search"
        aria-label="Filter events"
        onSubmit={(e) => e.preventDefault()}
        className="glass mb-4 grid grid-cols-2 gap-3 rounded-[20px] p-4 sm:p-5 md:grid-cols-4"
      >
        <div className="col-span-2">
          <Field label="Search by name" type="search" placeholder="Try “jazz”" {...bind('name')} />
        </div>
        <Field label="Venue" {...bind('venue')} />
        <SelectField label="Category" {...bind('category')}>
          <option value="">Any</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </SelectField>
        <div className="max-[26rem]:col-span-2">
          <Field label="From" type="date" {...bind('from')} />
        </div>
        <div className="max-[26rem]:col-span-2">
          <Field label="To" type="date" {...bind('to')} />
        </div>
        <Field label="Min price" type="number" min={0} inputMode="decimal" {...bind('minPrice')} />
        <Field label="Max price" type="number" min={0} inputMode="decimal" {...bind('maxPrice')} />
        {Object.values(filters).some(Boolean) && (
          <Button variant="ghost" className="col-span-2 md:col-span-4" onClick={() => setFilters(EMPTY)}>
            Clear filters
          </Button>
        )}
      </form>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !events ? (
        <SkeletonGrid />
      ) : events.length === 0 ? (
        <EmptyState title="No events match">
          <p className="text-fog">Try a different name, date or price range.</p>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} now={now} onBook={() => setBooking(event)} />
          ))}
        </div>
      )}

      {booking && <BookDialog event={booking} onClose={() => setBooking(undefined)} onChanged={reload} />}
    </>
  );
}
