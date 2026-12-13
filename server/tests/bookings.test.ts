import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp, createEvent, NOW, signIn, type TestContext } from './helpers.js';

let ctx: TestContext;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = buildTestApp();
  admin = await signIn(ctx, 'admin');
  user = await signIn(ctx, 'user');
});

const book = (eventId: number, tickets: unknown, auth = user) =>
  ctx.api.post(`/api/events/${eventId}/book`).set('Authorization', auth).send({ tickets });

const cancel = (bookingId: number, auth = user) =>
  ctx.api.post(`/api/bookings/${bookingId}/cancel`).set('Authorization', auth);

const myBookings = async (auth = user) =>
  (await ctx.api.get('/api/bookings/me').set('Authorization', auth)).body;

const seatsLeft = (eventId: number) =>
  (
    ctx.db.prepare('SELECT seats_available AS seats FROM events WHERE id = ?').get(eventId) as {
      seats: number;
    }
  ).seats;

describe('POST /api/events/:id/book', () => {
  it('requires a token', async () => {
    expect((await ctx.api.post('/api/events/1/book')).status).toBe(401);
  });

  it('records the booking and takes the seats', async () => {
    const event = await createEvent(ctx, admin, { price: 499.99, seatsAvailable: 10 });

    const res = await book(event.id, 3);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      tickets: 3,
      unitPrice: 499.99,
      totalPrice: 1499.97,
      status: 'confirmed',
      bookedAt: NOW.toISOString(),
      canCancel: true,
      event: { id: event.id, name: 'Monsoon Beats' },
    });
    expect(seatsLeft(event.id)).toBe(7);
  });

  it('keeps the price paid when the ticket price changes later', async () => {
    const event = await createEvent(ctx, admin, { price: 100 });
    await book(event.id, 2);

    await ctx.api.put(`/api/events/${event.id}`).set('Authorization', admin).send({ price: 900 });

    expect((await myBookings())[0]).toMatchObject({ unitPrice: 100, totalPrice: 200 });
  });

  it.each([0, -1, 1.5, '2', null, undefined])(
    'rejects %j tickets and leaves the seats alone',
    async (tickets) => {
      const event = await createEvent(ctx, admin, { seatsAvailable: 10 });

      const res = await book(event.id, tickets);

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/tickets/i);
      expect(seatsLeft(event.id)).toBe(10);
    },
  );

  it('rejects more tickets than there are seats', async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 4 });

    const res = await book(event.id, 5);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Only 4 seats are left');
    expect(seatsLeft(event.id)).toBe(4);
    expect(await myBookings()).toEqual([]);
  });

  it('sells the last seat once, even to simultaneous buyers', async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 1 });
    const other = await signIn(ctx);

    const results = await Promise.all([book(event.id, 1), book(event.id, 1, other)]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(results.find((r) => r.status === 409)?.body.error).toBe('This event is sold out');
    expect(seatsLeft(event.id)).toBe(0);
  });

  it.each([
    ['has already started', '2027-01-14T19:00:00.000Z'],
    ['starts at this very moment', NOW.toISOString()],
  ])('refuses an event that %s', async (_label, startsAt) => {
    const event = await createEvent(ctx, admin, { startsAt, seatsAvailable: 10 });

    const res = await book(event.id, 1);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already started/i);
    expect(seatsLeft(event.id)).toBe(10);
  });

  it('answers 404 for an unknown or deleted event', async () => {
    const event = await createEvent(ctx, admin);
    await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect((await book(event.id, 1)).status).toBe(404);
    expect((await book(999, 1)).status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: number, seats: unknown, auth = admin) =>
    ctx.api.post(`/api/events/${eventId}/add-seats`).set('Authorization', auth).send({ seats });

  it('adds seats for an admin', async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 10 });

    const res = await addSeats(event.id, 50);

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it('is refused to regular users', async () => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 10 });

    expect((await addSeats(event.id, 50, user)).status).toBe(403);
    expect(seatsLeft(event.id)).toBe(10);
  });

  it.each([0, -5, 2.5, '50', undefined])('rejects %j seats', async (seats) => {
    const event = await createEvent(ctx, admin, { seatsAvailable: 10 });

    expect((await addSeats(event.id, seats)).status).toBe(400);
    expect(seatsLeft(event.id)).toBe(10);
  });

  it('answers 404 for an unknown event', async () => {
    expect((await addSeats(999, 1)).status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it('requires a token', async () => {
    expect((await ctx.api.get('/api/bookings/me')).status).toBe(401);
  });

  it("returns only the caller's bookings, newest first", async () => {
    const event = await createEvent(ctx, admin);
    const other = await signIn(ctx);
    await book(event.id, 1);
    await book(event.id, 5, other);
    await book(event.id, 2);

    expect((await myBookings()).map((b: { tickets: number }) => b.tickets)).toEqual([2, 1]);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  async function bookedEvent(startsAt = '2027-03-01T19:30:00.000Z') {
    const event = await createEvent(ctx, admin, { seatsAvailable: 10, startsAt });
    const booking = (await book(event.id, 4)).body as { id: number };
    return { event, booking };
  }

  it('cancels the booking and returns the seats', async () => {
    const { event, booking } = await bookedEvent();

    const res = await cancel(booking.id);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'cancelled', canCancel: false });
    expect(seatsLeft(event.id)).toBe(10);
  });

  it('cannot be done twice', async () => {
    const { event, booking } = await bookedEvent();
    await cancel(booking.id);

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already cancelled/i);
    expect(seatsLeft(event.id)).toBe(10);
  });

  it.each(['user', 'admin'] as const)('is refused to another %s', async (role) => {
    const { event, booking } = await bookedEvent();

    const res = await cancel(booking.id, await signIn(ctx, role));

    expect(res.status).toBe(403);
    expect(seatsLeft(event.id)).toBe(6);
  });

  it('is refused once the event has started', async () => {
    const { event, booking } = await bookedEvent('2027-01-16T10:00:00.000Z');
    ctx.clock.current = new Date('2027-01-16T10:00:00.000Z');

    const res = await cancel(booking.id);

    expect(res.status).toBe(409);
    expect((await myBookings())[0]).toMatchObject({ status: 'confirmed', canCancel: false });
    expect(seatsLeft(event.id)).toBe(6);
  });

  it('answers 404 for an unknown booking', async () => {
    expect((await cancel(999)).status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  it('cancels upcoming bookings and keeps them in the history', async () => {
    const event = await createEvent(ctx, admin);
    await book(event.id, 2);

    await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect((await myBookings())[0]).toMatchObject({
      status: 'cancelled',
      canCancel: false,
      totalPrice: 999,
      event: { name: 'Monsoon Beats' },
    });
  });

  it('leaves bookings for events that already happened as confirmed', async () => {
    const event = await createEvent(ctx, admin, { startsAt: '2027-01-16T10:00:00.000Z' });
    await book(event.id, 1);
    ctx.clock.current = new Date('2027-02-01T00:00:00.000Z');

    await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect((await myBookings())[0].status).toBe('confirmed');
  });
});
