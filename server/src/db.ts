import Libsql from 'libsql';

export type Database = Libsql.Database;

const SCHEMA = `
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK (role IN ('user', 'admin'))
  );

  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY,
    code            TEXT NOT NULL,
    name            TEXT NOT NULL,
    venue           TEXT NOT NULL,
    category        TEXT NOT NULL,
    starts_at       TEXT NOT NULL,      -- UTC ISO-8601, so text order is time order
    price_cents     INTEGER NOT NULL CHECK (price_cents >= 0),
    seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
    deleted_at      TEXT                -- soft delete keeps booking history intact
  );

  -- A deleted event releases its code for reuse.
  CREATE UNIQUE INDEX IF NOT EXISTS events_live_code ON events (code) WHERE deleted_at IS NULL;

  CREATE TABLE IF NOT EXISTS bookings (
    id               INTEGER PRIMARY KEY,
    user_id          INTEGER NOT NULL REFERENCES users (id),
    event_id         INTEGER NOT NULL REFERENCES events (id),
    tickets          INTEGER NOT NULL CHECK (tickets >= 1),
    unit_price_cents INTEGER NOT NULL,  -- price at the time of booking
    total_cents      INTEGER NOT NULL,
    booked_at        TEXT NOT NULL,
    status           TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled'))
  );

  CREATE INDEX IF NOT EXISTS bookings_by_user ON bookings (user_id, booked_at);
`;

/** Opens (and if needed creates) the database: a SQLite file, or a hosted libSQL (Turso) URL. */
export function openDatabase(path: string, authToken?: string): Database {
  // shortcut: the synchronous client blocks the process while a hosted query runs; move to
  // @libsql/client if traffic ever needs requests to overlap.
  const db = new Libsql(path, { authToken } as Libsql.Options);
  // A hosted database manages its own journal and refuses this pragma.
  if (!path.startsWith('libsql:')) db.exec('PRAGMA journal_mode = WAL');
  db.exec(SCHEMA);
  return db;
}

/** First row of a query, if any. Not `.get()`: libsql's adds a `_metadata` field to the row. */
export function first<T>(db: Database, sql: string, ...params: unknown[]): T | undefined {
  return db.prepare(sql).all(...params)[0] as T | undefined;
}

/** Runs `work` atomically: every write in it is kept, or none is. */
export function transaction<T>(db: Database, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
