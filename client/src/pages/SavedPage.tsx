import { Heart } from 'lucide-react';
import { useState, ViewTransition } from 'react';
import { Link } from 'react-router';
import { BookDialog } from '../components/BookDialog';
import { EventCard } from '../components/EventCard';
import { PageTitle } from '../components/PageTitle';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { useNow, useResource } from '../hooks';
import { useSaved } from '../store';
import type { EventItem } from '../types';

export function SavedPage() {
  const { data, error, reload } = useResource<EventItem[]>('/api/events');
  const { ids } = useSaved();
  const [booking, setBooking] = useState<EventItem>();
  const now = useNow();
  const saved = data && ids.flatMap((id) => data.filter((e) => e.id === id));

  return (
    <>
      <PageTitle number="02" label="Wishlist" title="Saved events">
        Kept on this device until you remove them.
      </PageTitle>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !saved ? (
        <SkeletonGrid count={3} />
      ) : saved.length === 0 ? (
        <EmptyState title="Nothing saved yet" icon={<Heart aria-hidden="true" />}>
          <p className="text-fog">Tap the heart on any event to keep it here.</p>
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </EmptyState>
      ) : (
        <div className="card-grid">
          {saved.map((event) => (
            <ViewTransition key={event.id}>
              <div className="grid">
                <EventCard event={event} now={now} onBook={() => setBooking(event)} />
              </div>
            </ViewTransition>
          ))}
        </div>
      )}
      {booking && <BookDialog event={booking} onClose={() => setBooking(undefined)} onChanged={reload} />}
    </>
  );
}
