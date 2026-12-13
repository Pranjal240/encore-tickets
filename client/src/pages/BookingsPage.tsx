import {
  CalendarDays,
  CircleCheck,
  CircleSlash,
  History,
  IndianRupee,
  MapPin,
  ScanLine,
  Ticket,
} from 'lucide-react';
import { startTransition, useState, ViewTransition } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router';
import { artFor } from '../art';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Countdown } from '../components/Countdown';
import { CountUp } from '../components/CountUp';
import { PageTitle } from '../components/PageTitle';
import { Poster } from '../components/Poster';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
import { TicketDialog } from '../components/TicketDialog';
import { formatDateTime, formatMoney } from '../format';
import { useNow, useResource } from '../hooks';
import { useSession } from '../session';
import type { Booking } from '../types';

const TABS = ['All', 'Upcoming', 'Past', 'Cancelled'] as const;
type Tab = (typeof TABS)[number];

const STATE = {
  Upcoming: { label: 'Confirmed', icon: CircleCheck, tone: '!text-mint' },
  Past: { label: 'Attended', icon: History, tone: '!text-fog' },
  Cancelled: { label: 'Cancelled', icon: CircleSlash, tone: '!text-brand-ink' },
};

export function BookingsPage() {
  const { api } = useSession();
  const { data: bookings, error, reload } = useResource<Booking[]>('/api/bookings/me');
  const [cancelling, setCancelling] = useState<Booking>();
  const [tab, setTab] = useState<Tab>('All');
  const [viewing, setViewing] = useState<Booking>();
  const now = useNow();

  async function cancel(booking: Booking) {
    await api('POST', `/api/bookings/${booking.id}/cancel`);
    toast.success('Booking cancelled');
    reload();
  }

  const stateOf = (booking: Booking) =>
    booking.status === 'cancelled'
      ? 'Cancelled'
      : Date.parse(booking.event.startsAt) <= now
        ? 'Past'
        : 'Upcoming';
  const shown = bookings?.filter((b) => tab === 'All' || stateOf(b) === tab);

  const upcoming = (bookings ?? [])
    .filter((b) => stateOf(b) === 'Upcoming')
    .sort((a, b) => a.event.startsAt.localeCompare(b.event.startsAt));
  const next = upcoming[0];
  const paid = (bookings ?? []).filter((b) => stateOf(b) !== 'Cancelled');
  const stats = [
    { label: 'Coming up', icon: CalendarDays, value: upcoming.length },
    { label: 'Tickets held', icon: Ticket, value: upcoming.reduce((sum, b) => sum + b.tickets, 0) },
    { label: 'Total spent', icon: IndianRupee, value: paid.reduce((sum, b) => sum + b.totalPrice, 0), format: formatMoney },
    { label: 'Attended', icon: History, value: (bookings ?? []).filter((b) => stateOf(b) === 'Past').length },
  ];

  return (
    <>
      <PageTitle number="02" label="Tickets" title="My Bookings">
        Cancel any time before the event starts.
      </PageTitle>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !bookings || !shown ? (
        <SkeletonGrid count={3} />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" icon={<Ticket aria-hidden="true" />}>
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </EmptyState>
      ) : (
        <>
          {next && (
            <section
              aria-label="Next up"
              className="morph-in relative isolate mb-4 overflow-hidden rounded-3xl border border-line p-6 sm:p-10"
            >
              <Poster src={artFor(next.event, 1400)} className="absolute inset-0 -z-10" />
              <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/95 to-black/40" />
              <p className="eyebrow mb-2">Next up</p>
              <p className="mb-4 text-3xl font-extrabold sm:text-4xl">{next.event.name}</p>
              <Countdown to={next.event.startsAt} />
            </section>
          )}
          <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(({ label, icon: Icon, value, format }) => (
              <div key={label} className="glass card-glow rounded-3xl p-5">
                <Icon className="mb-3 size-5 text-brand-ink" aria-hidden="true" />
                <dd className="font-mono text-2xl font-semibold break-words">
                  <CountUp value={value} format={format} />
                </dd>
                <dt className="text-xs text-fog">{label}</dt>
              </div>
            ))}
          </dl>
          <div role="group" aria-label="Show" className="chip-rail mb-5 !gap-2">
            {TABS.map((name) => (
              <button
                key={name}
                type="button"
                className="chip"
                aria-pressed={tab === name}
                onClick={() => startTransition(() => setTab(name))}
              >
                {name}{' '}
                <span className="font-mono opacity-70">
                  {bookings.filter((b) => name === 'All' || stateOf(b) === name).length}
                </span>
              </button>
            ))}
          </div>

          {shown.length === 0 && (
            <EmptyState title="Nothing here" icon={<Ticket aria-hidden="true" />} />
          )}

          <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
            {shown.map((booking) => {
              const state = stateOf(booking);
              const { label, icon: Icon, tone } = STATE[state];
              const dim = state === 'Cancelled';
              return (
                <ViewTransition key={booking.id}>
                  <article
                    aria-label={booking.event.name}
                    className="glass flex flex-col overflow-hidden rounded-3xl min-[30rem]:flex-row"
                  >
                    <Poster
                      src={artFor({ ...booking.event }, 400)}
                      className={`h-32 shrink-0 min-[30rem]:h-auto min-[30rem]:w-36 ${dim ? 'grayscale' : ''}`}
                    />
                    <div className="min-w-0 flex-1 p-5">
                      <p className={`eyebrow mb-2 flex items-center gap-1.5 ${tone}`}>
                        <Icon className="size-3.5" aria-hidden="true" />
                        {label}
                      </p>
                      <h2 className={`text-xl font-extrabold tracking-tight break-words ${dim ? 'text-fog' : ''}`}>
                        {booking.event.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-fog">
                        <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                        {formatDateTime(booking.event.startsAt)}
                      </p>
                      <p className="flex items-center gap-1.5 text-sm text-fog">
                        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                        {booking.event.venue}
                      </p>

                      {/* The dashed rule is the tear line of the stub. */}
                      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-dashed border-white/25 pt-4">
                        <div className="font-mono">
                          <p className={`text-xl font-semibold ${dim ? 'text-fog line-through' : ''}`}>
                            {formatMoney(booking.totalPrice)}
                          </p>
                          <p className="text-xs text-fog">
                            {booking.tickets} × {formatMoney(booking.unitPrice)}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {state !== 'Cancelled' && (
                            <Button variant="ghost" onClick={() => setViewing(booking)}>
                              <ScanLine className="size-4" aria-hidden="true" /> View ticket
                            </Button>
                          )}
                          {booking.canCancel && (
                            <Button variant="danger" onClick={() => setCancelling(booking)}>
                              Cancel booking
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-fog">Booked {formatDateTime(booking.bookedAt)}</p>
                    </div>
                  </article>
                </ViewTransition>
              );
            })}
          </div>
        </>
      )}

      {viewing && <TicketDialog booking={viewing} onClose={() => setViewing(undefined)} />}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${cancelling.tickets} ticket(s) for ${cancelling.event.name} go back on sale.`}
          confirmLabel="Yes, cancel"
          dismissLabel="Keep booking"
          onConfirm={() => cancel(cancelling)}
          onClose={() => setCancelling(undefined)}
        />
      )}
    </>
  );
}
