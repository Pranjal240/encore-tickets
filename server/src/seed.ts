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
  ['LOL-01', 'Sunday Comedy Club', 'The Habitat, Mumbai', 'theatre', 0.2, 399, 45],
  ['FOOD-01', 'Street Eats Food Festival', 'Exhibition Grounds, Hyderabad', 'other', 1.1, 249, 800],
  ['YOGA-01', 'Sunrise Yoga in the Park', 'Cubbon Park, Bengaluru', 'other', 2.7, 0, 120],
  ['ACO-01', 'Acoustic Evenings Unplugged', 'The Piano Man, Delhi', 'concert', 3.3, 699, 38],
  ['ART-01', 'Colours of India Art Exhibition', 'City Gallery, Chennai', 'other', 4, 150, 300],
  ['KATH-01', 'Kathak Under the Arches', 'Jawahar Kala Kendra, Jaipur', 'theatre', 5.2, 550, 14],
  ['BAD-01', 'Smash Badminton Open', 'Balewadi Complex, Pune', 'sports', 6, 299, 650],
  ['EDM-01', 'Midnight DJ Arena', 'Beachside Club, Goa', 'concert', 6.4, 1999, 420],
  ['PITCH-01', 'Founder Pitch Night', 'T-Hub, Hyderabad', 'conference', 8, 500, 90],
  ['CRIC-01', 'T20 Premier League Night', 'Chepauk Stadium, Chennai', 'sports', 10, 1250, 2500],
  ['POT-01', 'Pottery Wheel Workshop', 'Clay Studio, Bengaluru', 'other', 11, 1100, 8],
  ['FILM-01', 'Open Air Cinema Screening', 'Race Course Lawns, Kolkata', 'other', 12, 350, 200],
  ['ROCK-01', 'Rock Band Showdown', 'Phoenix Arena, Pune', 'concert', 13, 899, 600],
  ['SYM-01', 'Winter Symphony Orchestra', 'NCPA Hall, Mumbai', 'concert', 15, 2500, 70],
  ['HOOP-01', 'City Hoops Basketball Final', 'Indoor Stadium, Delhi', 'sports', 18, 650, 900],
  ['TREK-01', 'Western Ghats Sunrise Trek', 'Lonavala Base, Pune', 'other', 19, 1350, 25],
  ['CYC-01', 'Coastal Cycling Ride', 'Marina Beach, Chennai', 'sports', 20, 200, 400],
  ['PLAY-01', 'The Glass Menagerie Play', 'Ravindra Bharathi, Hyderabad', 'theatre', 22, 450, 160],
  ['TEN-01', 'Clay Court Tennis Masters', 'DLTA Complex, Delhi', 'sports', 27, 950, 340],
  ['UX-27', 'Design and Product Summit', 'Convention Centre, Hyderabad', 'conference', 29, 3499, 260],
  ['FEST-01', 'Monsoon Music Festival', 'Vagator Grounds, Goa', 'concert', 33, 2799, 1500],
  ['LOL-02', 'Stand-up Special Night', 'Shanmukhananda Hall, Mumbai', 'theatre', 35, 799, 310],
  ['FOOD-02', 'Kolkata Food Tasting Trail', 'Park Street, Kolkata', 'other', 40, 600, 0],
  ['AI-27', 'AI Builders Conference', 'Expo Mart, Delhi', 'conference', 48, 4200, 500],
  ['JAZZ-12', 'Jazz by the Lake', 'Lakeview Amphitheatre, Jaipur', 'concert', 55, 1400, 110],
  ['DANCE-1', 'Contemporary Dance Theatre', 'Ranga Shankara, Bengaluru', 'theatre', 66, 500, 95],
  ['CODE-02', 'Campus Code Sprint', 'IIIT Campus, Hyderabad', 'other', 75, 0, 220],
  ['RUN-21K', 'City Half Marathon', 'Marine Drive, Mumbai', 'sports', 90, 900, 3000],
];

const DAY = 24 * 60 * 60 * 1000;

/** The regular account the sign-in page offers. example.test is a reserved domain. */
const DEMO_USER = { name: 'Asha', email: 'asha@example.test', password: 'demo1234' };

/** Safe to run repeatedly: existing accounts and events are left alone. */
export async function seed(
  db: Database,
  admin: { email: string; password: string },
  now = new Date(),
): Promise<void> {
  const account = registerSchema.parse({ name: 'Box Office Admin', ...admin });
  const accounts = [{ ...account, role: 'admin' as const }, { ...DEMO_USER, role: 'user' as const }];
  for (const user of accounts) {
    if (!first(db, 'SELECT id FROM users WHERE email = ?', user.email)) await createUser(db, user);
  }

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
  console.log('Seeded the admin and demo accounts and the sample events.');
}
