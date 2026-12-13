import { Plus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { PageTitle } from '../components/PageTitle';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { formatDateTime, formatMoney } from '../format';
import { useResource } from '../hooks';
import { useSession } from '../session';
import type { EventItem } from '../types';

type ModalState =
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | { kind: 'delete'; event: EventItem };

export function AdminPage() {
  const { api } = useSession();
  const { data: events, error, reload } = useResource<EventItem[]>('/api/events');
  const [modal, setModal] = useState<ModalState>();
  const close = () => setModal(undefined);

  async function remove(event: EventItem) {
    await api('DELETE', `/api/events/${event.id}`);
    toast.success('Event deleted');
    reload();
  }

  return (
    <>
      <PageTitle number="03" label="Admin" title="Manage events">
        <Button onClick={() => setModal({ kind: 'create' })}>
          <Plus className="size-4" aria-hidden="true" /> New event
        </Button>
      </PageTitle>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !events ? (
        <SkeletonGrid count={3} />
      ) : events.length === 0 ? (
        <EmptyState title="No upcoming events">
          <p className="text-fog">Create the first one.</p>
        </EmptyState>
      ) : (
        <ul className="glass divide-y divide-line rounded-[20px]">
          {events.map((event) => (
            <li
              key={event.id}
              aria-label={event.name}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:px-6"
            >
              <div className="min-w-56 flex-1">
                <h2 className="text-lg font-extrabold break-words">{event.name}</h2>
                <p className="text-sm text-fog">
                  {event.code} · {formatDateTime(event.startsAt)} · {event.venue}
                </p>
              </div>
              <p className="font-mono text-sm">
                <strong>{formatMoney(event.price)}</strong>
                <span className="text-fog"> · {event.seatsAvailable} seats</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => setModal({ kind: 'edit', event })}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => setModal({ kind: 'seats', event })}>
                  Add seats
                </Button>
                <Button variant="danger" onClick={() => setModal({ kind: 'delete', event })}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modal?.kind === 'create' && <EventFormDialog onClose={close} onSaved={reload} />}
      {modal?.kind === 'edit' && <EventFormDialog event={modal.event} onClose={close} onSaved={reload} />}
      {modal?.kind === 'seats' && <AddSeatsDialog event={modal.event} onClose={close} onSaved={reload} />}
      {modal?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={`${modal.event.name} is removed and any upcoming bookings for it are cancelled. This cannot be undone.`}
          confirmLabel="Delete event"
          dismissLabel="Keep event"
          onConfirm={() => remove(modal.event)}
          onClose={close}
        />
      )}
    </>
  );
}
