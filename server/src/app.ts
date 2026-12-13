import express from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { requireAuth } from './auth/auth.middleware.js';
import { authRoutes } from './auth/auth.routes.js';
import { createAuthService } from './auth/auth.service.js';
import { bookingRoutes, eventBookingRoutes } from './bookings/booking.routes.js';
import { createBookingService } from './bookings/booking.service.js';
import { errorHandler } from './errors.js';
import { eventRoutes } from './events/event.routes.js';
import { createEventService } from './events/event.service.js';

export interface AppOptions {
  db: DatabaseSync;
  jwtSecret: string;
  /** Injected so tests can control which events are in the past. */
  now?: () => Date;
}

/** Composition root: wires the database, services and routes together. */
export function createApp({ db, jwtSecret, now = () => new Date() }: AppOptions) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));

  const events = createEventService(db, now);
  const bookings = createBookingService(db, events, now);
  const signedIn = requireAuth(jwtSecret);

  app.use('/api/auth', authRoutes(createAuthService(db, jwtSecret)));
  app.use('/api/events', signedIn, eventRoutes(events), eventBookingRoutes(bookings));
  app.use('/api/bookings', signedIn, bookingRoutes(bookings));

  app.use(errorHandler);
  return app;
}
