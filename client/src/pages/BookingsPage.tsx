import { useState, type CSSProperties } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CardGridSkeleton, LoadError, Notice } from '../components/States';
import { formatDateTime, formatMoney } from '../format';
import { useResource } from '../hooks';
import { useSession } from '../session';
import type { Booking } from '../types';

export function BookingsPage() {
  const { api } = useSession();
  const { data: bookings, error, reload } = useResource<Booking[]>('/api/bookings/me');
  const [cancelling, setCancelling] = useState<Booking>();

  async function cancel(booking: Booking) {
    await api('POST', `/api/bookings/${booking.id}/cancel`);
    toast.success('Booking cancelled');
    reload();
  }

  return (
    <>
      <h1 className="mb-6 text-4xl font-extrabold sm:text-5xl">My Bookings</h1>

      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !bookings ? (
        <CardGridSkeleton count={3} />
      ) : bookings.length === 0 ? (
        <Notice title="No bookings yet">
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </Notice>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking, index) => {
            const cancelled = booking.status === 'cancelled';
            return (
              <article
                key={booking.id}
                aria-label={booking.event.name}
                className="glass rise flex flex-wrap items-center gap-x-8 gap-y-4 p-5"
                style={{ '--i': index } as CSSProperties}
              >
                <div className="min-w-60 flex-1">
                  <span
                    className={`mb-2 inline-block rounded-full px-3 py-1 text-xs font-bold tracking-widest uppercase ${
                      cancelled ? 'bg-white/10 text-fog' : 'bg-mint/15 text-mint'
                    }`}
                  >
                    {cancelled ? 'Cancelled' : 'Confirmed'}
                  </span>
                  <h2 className={`text-2xl font-extrabold break-words ${cancelled ? 'text-fog' : ''}`}>
                    {booking.event.name}
                  </h2>
                  <p className="text-sm text-fog">
                    {formatDateTime(booking.event.startsAt)} · {booking.event.venue}
                  </p>
                  <p className="text-xs text-fog">Booked {formatDateTime(booking.bookedAt)}</p>
                </div>
                <div className="tabular-nums">
                  <p
                    className={`font-display text-2xl font-extrabold ${cancelled ? 'text-fog line-through' : ''}`}
                  >
                    {formatMoney(booking.totalPrice)}
                  </p>
                  <p className="text-sm text-fog">
                    {booking.tickets} × {formatMoney(booking.unitPrice)}
                  </p>
                </div>
                {booking.canCancel && (
                  <Button variant="ghost" onClick={() => setCancelling(booking)}>
                    Cancel booking
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      )}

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
