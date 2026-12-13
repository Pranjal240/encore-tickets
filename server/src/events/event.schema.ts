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

export const addSeatsSchema = z.object({ seats: seatCount('Seats', 1) });

export const eventUpdateSchema = eventSchema
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update');

/** A date on its own covers the whole day (UTC); a date-time is taken as given. */
const boundary = (label: string, timeOfDay: string) =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], {
      error: `${label} must be a date such as 2027-03-01`,
    })
    .transform((value) =>
      new Date(value.length === 10 ? `${value}T${timeOfDay}Z` : value).toISOString(),
    );

const priceLimit = (label: string) =>
  z.coerce.number({ error: `${label} must be a number` }).min(0, `${label} cannot be negative`);

const searchFields = z
  .object({
    name: text('Name', 120),
    venue: text('Venue', 160),
    category: eventSchema.shape.category,
    from: boundary('Start date', '00:00:00.000'),
    to: boundary('End date', '23:59:59.999'),
    minPrice: priceLimit('Minimum price'),
    maxPrice: priceLimit('Maximum price'),
  })
  .partial()
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Minimum price cannot be above maximum price',
    path: ['minPrice'],
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: 'Start date cannot be after end date',
    path: ['from'],
  });

/** Empty form fields arrive as "", which means "no filter". */
export const searchSchema = z.preprocess(
  (query) => Object.fromEntries(Object.entries(query as object).filter(([, value]) => value !== '')),
  searchFields,
);

export type SearchFilters = z.infer<typeof searchFields>;
export type EventInput = z.infer<typeof eventSchema>;
