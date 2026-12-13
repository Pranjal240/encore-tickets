import { CalendarPlus, Printer } from 'lucide-react';
import { artFor } from '../art';
import { formatDateTime, formatMoney } from '../format';
import { addToCalendar } from '../ics';
import { useSession } from '../session';
import type { Booking } from '../types';
import { Button } from './Button';
import { Modal } from './Modal';
import { Poster } from './Poster';

export const bookingRef = (id: number) => `ENC-${String(id).padStart(6, '0')}`;

/** The booking as a ticket to show at the door, or print. */
export function TicketDialog({ booking, onClose }: { booking: Booking; onClose(): void }) {
  const { session } = useSession();
  const { event } = booking;
  const facts = [
    ['When', formatDateTime(event.startsAt)],
    ['Where', event.venue],
    ['Name', session!.user.name],
    ['Tickets', `${booking.tickets} × ${formatMoney(booking.unitPrice)}`],
    ['Paid', formatMoney(booking.totalPrice)],
    ['Reference', bookingRef(booking.id)],
  ];

  return (
    <Modal title="Your ticket" onClose={onClose}>
      <div className="printable ticket">
        <Poster src={artFor(event, 700)} className="h-36" />
        <div className="p-5">
          <p className="eyebrow mb-1">Admit {booking.tickets}</p>
          <p className="text-2xl leading-tight font-extrabold">{event.name}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {facts.map(([term, value]) => (
              <div key={term} className="min-w-0">
                <dt className="text-xs text-fog">{term}</dt>
                <dd className="font-bold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Decoration only; the reference above is what identifies the booking. */}
        <div aria-hidden="true" className="stripes" />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button className="flex-1" onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden="true" /> Print
        </Button>
        <Button variant="ghost" className="flex-1" onClick={() => addToCalendar(event)}>
          <CalendarPlus className="size-4" aria-hidden="true" /> Add to calendar
        </Button>
      </div>
    </Modal>
  );
}
