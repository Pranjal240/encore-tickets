import { Armchair, Ban, CalendarDays, Copy, IndianRupee, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { artFor, CATEGORY_META } from '../art';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { PageTitle } from '../components/PageTitle';
import { Poster } from '../components/Poster';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { formatDateTime, formatMoney } from '../format';
import { useResource } from '../hooks';
import { useSession } from '../session';
import { CATEGORIES, type EventItem } from '../types';

type ModalState =
  | { kind: 'create'; template?: EventItem }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | { kind: 'delete'; event: EventItem };

export function AdminPage() {
  const { api } = useSession();
  const { data: events, error, reload } = useResource<EventItem[]>('/api/events');
  const [modal, setModal] = useState<ModalState>();
  const close = () => setModal(undefined);
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState('');
  const needle = term.trim().toLowerCase();
  const shown = events?.filter(
    (e) =>
      (!category || e.category === category) &&
      `${e.name} ${e.code} ${e.venue}`.toLowerCase().includes(needle),
  );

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

      {events && events.length > 0 && (
        <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(
            [
              [CalendarDays, 'Upcoming events', events.length],
              [Armchair, 'Seats on sale', events.reduce((sum, e) => sum + e.seatsAvailable, 0)],
              [Ban, 'Sold out', events.filter((e) => e.seatsAvailable === 0).length],
              [IndianRupee, 'Unsold value', formatMoney(events.reduce((sum, e) => sum + e.price * e.seatsAvailable, 0))],
            ] as const
          ).map(([Icon, term, value]) => (
            <div key={term} className="glass rounded-2xl p-4">
              <Icon className="mb-3 size-5 text-brand-ink" aria-hidden="true" />
              <dd className="font-mono text-base font-semibold break-words sm:text-2xl">{value}</dd>
              <dt className="text-xs text-fog">{term}</dt>
            </div>
          ))}
        </dl>
      )}

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !events || !shown ? (
        <SkeletonGrid count={3} />
      ) : events.length === 0 ? (
        <EmptyState title="No upcoming events">
          <p className="text-fog">Create the first one.</p>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <label className="relative min-w-52 flex-1">
              <span className="sr-only">Find in events</span>
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fog" aria-hidden="true" />
              <input type="search" className="field !pl-11" placeholder="Name, code or venue" value={term} onChange={(e) => setTerm(e.target.value)} />
            </label>
            <div role="group" aria-label="Show category" className="chip-rail !gap-2">
              {CATEGORIES.map((name) => (
                <button key={name} type="button" className="chip" aria-pressed={category === name} onClick={() => setCategory(category === name ? '' : name)}>
                  {CATEGORY_META[name].label}
                </button>
              ))}
            </div>
          </div>
          {shown.length === 0 && <p className="py-8 text-center text-fog">No event matches.</p>}
          <ul className="glass divide-y divide-line rounded-[20px]">
          {shown.map((event) => (
            <li
              key={event.id}
              aria-label={event.name}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:px-6"
            >
              <Poster src={artFor(event, 200)} className="size-16 shrink-0 rounded-xl" />
              <div className="min-w-40 flex-1 sm:min-w-56">
                <h2 className="text-lg font-extrabold break-words">{event.name}</h2>
                <p className="text-sm text-fog">
                  {event.code} · {formatDateTime(event.startsAt)} · {event.venue}
                </p>
              </div>
              <p className="font-mono text-sm">
                <strong>{formatMoney(event.price)}</strong>
                <span className="text-fog"> · {event.seatsAvailable} seats</span>
              </p>
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                <Button variant="ghost" onClick={() => setModal({ kind: 'edit', event })}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => setModal({ kind: 'seats', event })}>
                  Add seats
                </Button>
                <Button variant="ghost" onClick={() => setModal({ kind: 'create', template: event })}>
                  <Copy className="size-4" aria-hidden="true" /> Duplicate
                </Button>
                <Button variant="danger" onClick={() => setModal({ kind: 'delete', event })}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
          </ul>
        </>
      )}

      {modal?.kind === 'create' && (
        <EventFormDialog template={modal.template} onClose={close} onSaved={reload} />
      )}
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
