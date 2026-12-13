import { z } from 'zod';
import { seatCount } from '../events/event.schema.js';

export const bookingSchema = z.object({ tickets: seatCount('Tickets', 1) });
