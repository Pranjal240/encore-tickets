import { z } from 'zod';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;

const text = (label: string, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

export const seatCount = (label: string, min: number) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be at least ${min}`)
    .max(1_000_000, `${label} is too large`);

export const eventSchema = z.object({
  code: text('Event code', 32).transform((code) => code.toUpperCase()),
  name: text('Name', 120),
  venue: text('Venue', 160),
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  startsAt: z.iso
    .datetime({ offset: true, error: 'Date must be an ISO-8601 date and time with a time zone' })
    .transform((value) => new Date(value).toISOString()),
  price: z
    .number({ error: 'Price must be a number' })
    .min(0, 'Price cannot be negative')
    .max(10_000_000, 'Price is too large')
    .multipleOf(0.01, 'Price can have at most two decimals'),
  seatsAvailable: seatCount('Seats', 0),
});

export const eventUpdateSchema = eventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update');

export type EventInput = z.infer<typeof eventSchema>;
