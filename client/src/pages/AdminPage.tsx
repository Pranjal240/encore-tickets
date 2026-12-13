import { Plus } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import toast from 'react-hot-toast';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { CardGridSkeleton, LoadError, Notice } from '../components/States';
import { formatDateTime, formatMoney } from '../format';
import { useResource } from '../hooks';
import { useSession } from '../session';
import type { EventItem } from '../types';

type Action = { kind: 'create' } | { kind: 'edit' | 'seats' | 'delete'; event: EventItem };

export function AdminPage() {
  const { api } = useSession();
  const { data: events, error, reload } = useResource<EventItem[]>('/api/events');
  const [action, setAction] = useState<Action>();
  const close = () => setAction(undefined);

  async function remove(event: EventItem) {
    await api('DELETE', `/api/events/${event.id}`);
    toast.success('Event deleted');
    reload();
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Manage events</h1>
        <Button onClick={() => setAction({ kind: 'create' })}>
          <Plus className="size-4" aria-hidden="true" /> New event
        </Button>
      </div>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !events ? (
        <CardGridSkeleton count={3} />
      ) : events.length === 0 ? (
        <Notice title="No upcoming events">
          <p className="text-fog">Create the first one.</p>
        </Notice>
      ) : (
        <ul className="grid gap-3">
          {events.map((event, index) => (
            <li
              key={event.id}
              aria-label={event.name}
              className="glass rise flex flex-wrap items-center gap-x-6 gap-y-3 p-4"
              style={{ '--i': index } as CSSProperties}
            >
              <div className="min-w-56 flex-1">
                <h2 className="text-lg font-extrabold break-words">{event.name}</h2>
                <p className="text-sm text-fog">
                  {event.code} · {formatDateTime(event.startsAt)} · {event.venue}
                </p>
              </div>
              <p className="text-sm tabular-nums">
                <strong>{formatMoney(event.price)}</strong>
                <span className="text-fog"> · {event.seatsAvailable} seats</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => setAction({ kind: 'edit', event })}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => setAction({ kind: 'seats', event })}>
                  Add seats
                </Button>
                <Button
                  variant="ghost"
                  className="text-brand-ink!"
                  onClick={() => setAction({ kind: 'delete', event })}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {action?.kind === 'create' && <EventFormDialog onClose={close} onSaved={reload} />}
      {action?.kind === 'edit' && (
        <EventFormDialog event={action.event} onClose={close} onSaved={reload} />
      )}
      {action?.kind === 'seats' && (
        <AddSeatsDialog event={action.event} onClose={close} onSaved={reload} />
      )}
      {action?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={`${action.event.name} is removed and any upcoming bookings for it are cancelled. This cannot be undone.`}
          confirmLabel="Delete event"
          dismissLabel="Keep event"
          onConfirm={() => remove(action.event)}
          onClose={close}
        />
      )}
    </>
  );
}
