import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp, createEvent, signIn, type TestContext } from './helpers.js';

let ctx: TestContext;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = buildTestApp();
  admin = await signIn(ctx, 'admin');
  user = await signIn(ctx, 'user');

  await createEvent(ctx, admin, {
    code: 'ROCK',
    name: 'Rock the Harbour',
    venue: 'Marine Grounds, Mumbai',
    category: 'concert',
    startsAt: '2027-02-10T18:00:00.000Z',
    price: 1500,
  });
  await createEvent(ctx, admin, {
    code: 'DEVS',
    name: 'DevSummit 100%',
    venue: 'Tech Park, Bengaluru',
    category: 'conference',
    startsAt: '2027-03-20T09:00:00.000Z',
    price: 500,
  });
  await createEvent(ctx, admin, {
    code: 'DERBY',
    name: 'City Derby',
    venue: 'Salt Lake Stadium',
    category: 'sports',
    startsAt: '2027-01-05T14:00:00.000Z', // already over at the test clock
    price: 250,
  });
});

async function search(query: Record<string, string>) {
  const res = await ctx.api.get('/api/events/search').query(query).set('Authorization', user);
  return { res, codes: (res.body as { code: string }[]).map?.((e) => e.code) };
}

describe('GET /api/events/search', () => {
  it('requires a token', async () => {
    expect((await ctx.api.get('/api/events/search')).status).toBe(401);
  });

  it.each([
    ['name, partial and case-insensitive', { name: 'harbour' }, ['ROCK']],
    ['venue', { venue: 'bengaluru' }, ['DEVS']],
    ['category', { category: 'concert' }, ['ROCK']],
    ['minimum price', { minPrice: '501' }, ['ROCK']],
    ['maximum price', { maxPrice: '500' }, ['DEVS']],
    ['price range, inclusive', { minPrice: '500', maxPrice: '1500' }, ['ROCK', 'DEVS']],
    ['start of a date range', { from: '2027-03-01' }, ['DEVS']],
    ['a date range, including the whole last day', { from: '2027-02-01', to: '2027-02-10' }, ['ROCK']],
    ['end of a range only, still upcoming', { to: '2027-02-28' }, ['ROCK']],
    ['several filters together', { name: 'r', category: 'conference' }, []],
  ])('filters by %s', async (_label, query, expected) => {
    expect((await search(query)).codes).toEqual(expected);
  });

  it('shows only upcoming events when no date range is given', async () => {
    expect((await search({})).codes).toEqual(['ROCK', 'DEVS']);
  });

  it('includes past events when the date range asks for them', async () => {
    expect((await search({ from: '2027-01-01', to: '2027-01-31' })).codes).toEqual(['DERBY']);
  });

  it('treats wildcard characters literally', async () => {
    expect((await search({ name: '100%' })).codes).toEqual(['DEVS']);
    expect((await search({ name: '_' })).codes).toEqual([]);
  });

  it('ignores blank filters sent by empty form fields', async () => {
    expect((await search({ name: '', category: '', minPrice: '' })).codes).toEqual(['ROCK', 'DEVS']);
  });

  it.each([
    [{ minPrice: 'cheap' }],
    [{ minPrice: '900', maxPrice: '100' }],
    [{ from: '2027-05-01', to: '2027-04-01' }],
    [{ from: 'soon' }],
    [{ category: 'picnic' }],
  ])('rejects %j with a clear error', async (query) => {
    const { res } = await search(query);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });
});
