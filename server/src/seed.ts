import { pathToFileURL } from 'node:url';
import { registerSchema } from './auth/auth.schema.js';
import { createUser } from './auth/auth.service.js';
import { loadConfig } from './config.js';
import { type Database, first, openDatabase } from './db.js';
import { createEventService } from './events/event.service.js';
import type { EventInput } from './events/event.schema.js';

/** [code, name, venue, category, days from now, price, seats] */
const SAMPLES: [string, string, string, EventInput['category'], number, number, number][] = [
  ['NEON-01', 'Neon Nights Live', 'Marine Grounds, Mumbai', 'concert', 9, 1499, 240],
  ['DEVS-27', 'DevSummit 2027', 'Tech Park, Bengaluru', 'conference', 16, 2999, 180],
  ['DERBY-7', 'City Derby Final', 'Salt Lake Stadium, Kolkata', 'sports', 23, 799, 500],
  ['STAGE-3', 'The Last Monsoon', 'Prithvi Theatre, Mumbai', 'theatre', 30, 600, 12],
  ['SUFI-02', 'Sufi Under Stars', 'Amber Courtyard, Jaipur', 'concert', 38, 1200, 0],
  ['HACK-09', 'BuildNight Hackathon', 'IIT Campus, Delhi', 'other', 45, 0, 300],
  ['RUN-10K', 'Sunrise 10K Run', 'Law College Road, Pune', 'sports', 52, 450, 1000],
  ['JAZZ-11', 'Blue Hour Jazz', 'The Loft, Goa', 'concert', 60, 1800, 4],
];

const DAY = 24 * 60 * 60 * 1000;

/** Safe to run repeatedly: existing accounts and events are left alone. */
export async function seed(
  db: Database,
  admin: { email: string; password: string },
  now = new Date(),
): Promise<void> {
  const account = registerSchema.parse({ name: 'Box Office Admin', ...admin });
  const existing = first(db, 'SELECT id FROM users WHERE email = ?', account.email);
  if (!existing) await createUser(db, { ...account, role: 'admin' });

  if (first(db, 'SELECT 1 FROM events LIMIT 1')) return;
  const events = createEventService(db, () => now);
  for (const [code, name, venue, category, days, price, seatsAvailable] of SAMPLES) {
    const startsAt = new Date(now.getTime() + days * DAY).toISOString();
    events.create({ code, name, venue, category, startsAt, price, seatsAvailable });
  }
}

// Run directly: `npm run seed`
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (see .env.example)');
  }
  const config = loadConfig(process.env);
  const db = openDatabase(config.databasePath, config.databaseToken);
  await seed(db, { email, password });
  db.close();
  console.log('Seeded the admin account and sample events.');
}
