import type { DatabaseSync } from 'node:sqlite';
import { transaction } from '../db.js';
import { HttpError } from '../errors.js';
import type { EventInput, SearchFilters } from './event.schema.js';

export interface Event extends EventInput {
  id: number;
}

type EventRow = Omit<Event, 'price'> & { priceCents: number };

const COLUMNS = `id, code, name, venue, category, starts_at AS startsAt,
  price_cents AS priceCents, seats_available AS seatsAvailable`;

const SQLITE_CONSTRAINT_UNIQUE = 2067;

const toEvent = ({ priceCents, ...row }: EventRow): Event => ({ ...row, price: priceCents / 100 });
/** Makes %, _ and \ in a search term match themselves. */
const contains = (term: string) => `%${term.replace(/[\\%_]/g, '\\$&')}%`;
const toCents = (price: number) => Math.round(price * 100);

export function createEventService(db: DatabaseSync, now: () => Date) {
  function get(id: number): Event {
    const row = db
      .prepare(`SELECT ${COLUMNS} FROM events WHERE id = ? AND deleted_at IS NULL`)
      .get(id) as EventRow | undefined;
    if (!row) throw new HttpError(404, 'Event not found');
    return toEvent(row);
  }

  /** Runs a write, translating a clash on the unique code into a message people understand. */
  function guardCode<T>(code: string, write: () => T): T {
    try {
      return write();
    } catch (error) {
      if ((error as { errcode?: number }).errcode === SQLITE_CONSTRAINT_UNIQUE) {
        throw new HttpError(409, `Event code ${code} is already in use`, {
          code: 'Already in use',
        });
      }
      throw error;
    }
  }

  return {
    get,

    /** Upcoming events only, unless `from` explicitly reaches back into the past. */
    search(filters: SearchFilters): Event[] {
      const { name, venue, category, from, to, minPrice, maxPrice } = filters;
      const clauses = ['deleted_at IS NULL', from ? 'starts_at >= ?' : 'starts_at > ?'];
      const values: (string | number)[] = [from ?? now().toISOString()];

      const where = (clause: string, value: string | number | undefined) => {
        if (value === undefined) return;
        clauses.push(clause);
        values.push(value);
      };
      where("name LIKE ? ESCAPE '\\'", name && contains(name));
      where("venue LIKE ? ESCAPE '\\'", venue && contains(venue));
      where('category = ?', category);
      where('starts_at <= ?', to);
      where('price_cents >= ?', minPrice === undefined ? undefined : toCents(minPrice));
      where('price_cents <= ?', maxPrice === undefined ? undefined : toCents(maxPrice));

      const rows = db
        .prepare(
          `SELECT ${COLUMNS} FROM events WHERE ${clauses.join(' AND ')} ORDER BY starts_at, id`,
        )
        .all(...values) as unknown as EventRow[];
      return rows.map(toEvent);
    },

    create(input: EventInput): Event {
      const { lastInsertRowid } = guardCode(input.code, () =>
        db
          .prepare(
            `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(
            input.code,
            input.name,
            input.venue,
            input.category,
            input.startsAt,
            toCents(input.price),
            input.seatsAvailable,
          ),
      );
      return get(Number(lastInsertRowid));
    },

    update(id: number, changes: Partial<EventInput>): Event {
      const next = { ...get(id), ...changes };
      guardCode(next.code, () =>
        db
          .prepare(
            `UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
             price_cents = ?, seats_available = ? WHERE id = ?`,
          )
          .run(
            next.code,
            next.name,
            next.venue,
            next.category,
            next.startsAt,
            toCents(next.price),
            next.seatsAvailable,
            id,
          ),
      );
      return get(id);
    },

    addSeats(id: number, seats: number): Event {
      get(id);
      db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(
        seats,
        id,
      );
      return get(id);
    },

    /** Soft-deletes the event. Holders of tickets for a future date have them cancelled. */
    remove(id: number): void {
      transaction(db, () => {
        const { startsAt } = get(id);
        const deletedAt = now().toISOString();
        db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(deletedAt, id);
        if (startsAt > deletedAt) {
          db.prepare("UPDATE bookings SET status = 'cancelled' WHERE event_id = ?").run(id);
        }
      });
    },
  };
}

export type EventService = ReturnType<typeof createEventService>;
