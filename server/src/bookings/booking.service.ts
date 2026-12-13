import type { DatabaseSync } from 'node:sqlite';
import { transaction } from '../db.js';
import { HttpError } from '../errors.js';
import type { EventService } from '../events/event.service.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  canCancel: boolean;
  event: { id: number; code: string; name: string; venue: string; category: string; startsAt: string };
}

interface BookingRow {
  id: number;
  userId: number;
  tickets: number;
  unitPriceCents: number;
  totalCents: number;
  status: BookingStatus;
  bookedAt: string;
  eventId: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
}

// Joins deleted events too: a booking record must stay readable for its owner.
const SELECT = `
  SELECT b.id, b.user_id AS userId, b.tickets, b.unit_price_cents AS unitPriceCents,
         b.total_cents AS totalCents, b.status, b.booked_at AS bookedAt,
         e.id AS eventId, e.code, e.name, e.venue, e.category, e.starts_at AS startsAt
  FROM bookings b JOIN events e ON e.id = b.event_id`;

export function createBookingService(db: DatabaseSync, events: EventService, now: () => Date) {
  const hasStarted = (startsAt: string) => startsAt <= now().toISOString();

  const toBooking = (row: BookingRow): Booking => ({
    id: row.id,
    tickets: row.tickets,
    unitPrice: row.unitPriceCents / 100,
    totalPrice: row.totalCents / 100,
    status: row.status,
    bookedAt: row.bookedAt,
    canCancel: row.status === 'confirmed' && !hasStarted(row.startsAt),
    event: {
      id: row.eventId,
      code: row.code,
      name: row.name,
      venue: row.venue,
      category: row.category,
      startsAt: row.startsAt,
    },
  });

  function findRow(id: number): BookingRow {
    const row = db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as BookingRow | undefined;
    if (!row) throw new HttpError(404, 'Booking not found');
    return row;
  }

  return {
    book(userId: number, eventId: number, tickets: number): Booking {
      return transaction(db, () => {
        const event = events.get(eventId);
        if (hasStarted(event.startsAt)) {
          throw new HttpError(409, 'This event has already started');
        }
        if (event.seatsAvailable === 0) throw new HttpError(409, 'This event is sold out');
        if (tickets > event.seatsAvailable) {
          const left = event.seatsAvailable;
          throw new HttpError(409, left === 1 ? 'Only 1 seat is left' : `Only ${left} seats are left`);
        }

        db.prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ?').run(
          tickets,
          eventId,
        );
        const unitPriceCents = Math.round(event.price * 100);
        const { lastInsertRowid } = db
          .prepare(
            `INSERT INTO bookings
               (user_id, event_id, tickets, unit_price_cents, total_cents, booked_at, status)
             VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
          )
          .run(userId, eventId, tickets, unitPriceCents, unitPriceCents * tickets, now().toISOString());
        return toBooking(findRow(Number(lastInsertRowid)));
      });
    },

    listFor(userId: number): Booking[] {
      const rows = db
        .prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
        .all(userId) as unknown as BookingRow[];
      return rows.map(toBooking);
    },

    cancel(userId: number, bookingId: number): Booking {
      return transaction(db, () => {
        const row = findRow(bookingId);
        if (row.userId !== userId) {
          throw new HttpError(403, 'Only the person who made this booking can cancel it');
        }
        if (row.status === 'cancelled') {
          throw new HttpError(409, 'This booking is already cancelled');
        }
        if (hasStarted(row.startsAt)) {
          throw new HttpError(409, 'The event has started, so this booking can no longer be cancelled');
        }

        db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
        db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(
          row.tickets,
          row.eventId,
        );
        return toBooking(findRow(bookingId));
      });
    },
  };
}

export type BookingService = ReturnType<typeof createBookingService>;
