import { Router } from 'express';
import type { SessionUser } from '../auth/auth.middleware.js';
import { parse, parseId } from '../validate.js';
import { bookingSchema } from './booking.schema.js';
import type { BookingService } from './booking.service.js';

/** Mounted under /api/events. */
export function eventBookingRoutes(bookings: BookingService) {
  const router = Router();

  router.post('/:id/book', (req, res) => {
    const { id: userId } = res.locals.user as SessionUser;
    const { tickets } = parse(bookingSchema, req.body);
    res.status(201).json(bookings.book(userId, parseId(req.params.id), tickets));
  });

  return router;
}

/** Mounted under /api/bookings. */
export function bookingRoutes(bookings: BookingService) {
  const router = Router();

  router.get('/me', (_req, res) => {
    res.json(bookings.listFor((res.locals.user as SessionUser).id));
  });

  router.post('/:id/cancel', (req, res) => {
    const { id: userId } = res.locals.user as SessionUser;
    res.json(bookings.cancel(userId, parseId(req.params.id)));
  });

  return router;
}
