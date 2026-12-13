import { CircleCheck, CircleSlash } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageTitle } from '../components/PageTitle';
import { EmptyState, ErrorState, SkeletonGrid } from '../components/States';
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
      <PageTitle number="02" label="Tickets" title="My Bookings">
        Cancel any time before the event starts.
      </PageTitle>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !bookings ? (
        <SkeletonGrid count={3} />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet">
          <Link to="/" className="btn btn-primary">
            Browse events
          </Link>
        </EmptyState>
      ) : (
        <div className="glass divide-y divide-line rounded-[20px]">
          {bookings.map((booking) => {
            const cancelled = booking.status === 'cancelled';
            const Icon = cancelled ? CircleSlash : CircleCheck;
            return (
              <article
                key={booking.id}
                aria-label={booking.event.name}
                className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5 sm:p-6"
              >
                <div className="min-w-60 flex-1">
                  <p className={`eyebrow mb-2 flex items-center gap-1.5 ${cancelled ? '!text-fog' : '!text-mint'}`}>
                    <Icon className="size-3.5" aria-hidden="true" />
                    {cancelled ? 'Cancelled' : 'Confirmed'}
                  </p>
                  <h2 className={`text-xl font-extrabold tracking-tight break-words ${cancelled ? 'text-fog' : ''}`}>
                    {booking.event.name}
                  </h2>
                  <p className="text-sm text-fog">
                    {formatDateTime(booking.event.startsAt)} · {booking.event.venue}
                  </p>
                  <p className="text-xs text-fog">Booked {formatDateTime(booking.bookedAt)}</p>
                </div>

                <div className="font-mono">
                  <p className={`text-xl font-semibold ${cancelled ? 'text-fog line-through' : ''}`}>
                    {formatMoney(booking.totalPrice)}
                  </p>
                  <p className="text-xs text-fog">
                    {booking.tickets} × {formatMoney(booking.unitPrice)}
                  </p>
                </div>

                {booking.canCancel && (
                  <Button variant="danger" onClick={() => setCancelling(booking)}>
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
