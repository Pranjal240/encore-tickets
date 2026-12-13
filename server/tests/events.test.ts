import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp, createEvent, eventInput, signIn, type TestContext } from './helpers.js';

let ctx: TestContext;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = buildTestApp();
  admin = await signIn(ctx, 'admin');
  user = await signIn(ctx, 'user');
});

const listEvents = async () =>
  (await ctx.api.get('/api/events').set('Authorization', user)).body as { code: string }[];

describe('event endpoints require a valid token', () => {
  it.each([
    ['get', '/api/events'],
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
  ] as const)('%s %s', async (method, path) => {
    const missing = await ctx.api[method](path);
    const forged = await ctx.api[method](path).set('Authorization', 'Bearer not.a.token');

    expect(missing.status).toBe(401);
    expect(forged.status).toBe(401);
  });
});

describe('admin-only actions', () => {
  it('are refused to regular users', async () => {
    const { id } = await createEvent(ctx, admin);

    const attempts = await Promise.all([
      ctx.api.post('/api/events').set('Authorization', user).send(eventInput()),
      ctx.api.put(`/api/events/${id}`).set('Authorization', user).send({ name: 'Mine now' }),
      ctx.api.delete(`/api/events/${id}`).set('Authorization', user),
    ]);

    expect(attempts.map((res) => res.status)).toEqual([403, 403, 403]);
  });
});

describe('POST /api/events', () => {
  it('creates an event with every field', async () => {
    const input = eventInput({ code: 'ROCK-01' });

    const res = await ctx.api.post('/api/events').set('Authorization', admin).send(input);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...input });
  });

  it('rejects a duplicate event code with a clear error, ignoring case', async () => {
    await createEvent(ctx, admin, { code: 'ROCK-01' });

    const res = await ctx.api
      .post('/api/events')
      .set('Authorization', admin)
      .send(eventInput({ code: 'rock-01' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code ROCK-01 is already in use');
    expect(await listEvents()).toHaveLength(1);
  });

  it.each([
    ['code', ''],
    ['name', '   '],
    ['venue', ''],
    ['category', 'picnic'],
    ['startsAt', 'next tuesday'],
    ['price', -1],
    ['price', 10.999],
    ['seatsAvailable', 2.5],
    ['seatsAvailable', -5],
  ])('rejects invalid %s: %j', async (field, value) => {
    const res = await ctx.api
      .post('/api/events')
      .set('Authorization', admin)
      .send(eventInput({ [field]: value }));

    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty(field);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent(ctx, admin, { code: 'LATER', startsAt: '2027-06-01T10:00:00.000Z' });
    await createEvent(ctx, admin, { code: 'SOON', startsAt: '2027-02-01T10:00:00.000Z' });
    await createEvent(ctx, admin, { code: 'GONE', startsAt: '2027-01-01T10:00:00.000Z' });

    expect((await listEvents()).map((e) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('compares instants, not text, across time zones', async () => {
    // 17:00 at +05:30 is 11:30 UTC, half an hour before the test clock.
    await createEvent(ctx, admin, { code: 'IST-PAST', startsAt: '2027-01-15T17:00:00+05:30' });

    expect(await listEvents()).toEqual([]);
  });
});

describe('PUT /api/events/:id', () => {
  it('updates the given fields and keeps the rest', async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ name: 'Renamed', price: 750 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...event, name: 'Renamed', price: 750 });
  });

  it('allows an event to keep its own code', async () => {
    const event = await createEvent(ctx, admin, { code: 'KEEP' });

    const res = await ctx.api
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ code: 'keep' });

    expect(res.status).toBe(200);
  });

  it('rejects a code that another event already uses', async () => {
    await createEvent(ctx, admin, { code: 'TAKEN' });
    const event = await createEvent(ctx, admin, { code: 'MINE' });

    const res = await ctx.api
      .put(`/api/events/${event.id}`)
      .set('Authorization', admin)
      .send({ code: 'taken' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code TAKEN is already in use');
  });

  it('rejects an empty update', async () => {
    const event = await createEvent(ctx, admin);

    const res = await ctx.api.put(`/api/events/${event.id}`).set('Authorization', admin).send({});

    expect(res.status).toBe(400);
  });

  it.each(['999', 'abc'])('answers 404 for event "%s"', async (id) => {
    const res = await ctx.api
      .put(`/api/events/${id}`)
      .set('Authorization', admin)
      .send({ name: 'Nobody' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('removes the event and frees its code', async () => {
    const event = await createEvent(ctx, admin, { code: 'BYE' });

    const res = await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect(res.status).toBe(204);
    expect(await listEvents()).toEqual([]);
    await createEvent(ctx, admin, { code: 'BYE' });
  });

  it('answers 404 when the event is already gone', async () => {
    const event = await createEvent(ctx, admin);
    await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    const res = await ctx.api.delete(`/api/events/${event.id}`).set('Authorization', admin);

    expect(res.status).toBe(404);
  });
});
