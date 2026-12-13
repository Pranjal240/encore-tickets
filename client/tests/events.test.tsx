import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { datePresets } from '../src/filters';
import { asha, fakeApi, inDays, makeEvent, renderApp } from './fakeApi';

const events = [
  makeEvent(),
  makeEvent({ id: 2, name: 'Sold Out Show', seatsAvailable: 0 }),
  makeEvent({ id: 3, name: 'Already Begun', startsAt: inDays(-1) }),
];

const card = (name: string) => screen.findByRole('article', { name });

describe('events page', () => {
  it('disables booking for sold-out and started events', async () => {
    fakeApi({ 'GET /api/events': { body: events } });
    renderApp('/', asha);

    expect(within(await card('Neon Nights')).getByRole('button', { name: 'Book' })).toBeEnabled();
    expect(within(await card('Sold Out Show')).getByRole('button', { name: 'Sold out' })).toBeDisabled();
    expect(within(await card('Already Begun')).getByRole('button', { name: 'Started' })).toBeDisabled();
  });

  it('books the chosen number of tickets and shows the total first', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: events },
      'POST /api/events/1/book': { status: 201, body: {} },
    });
    const user = renderApp('/', asha);

    await user.click(within(await card('Neon Nights')).getByRole('button', { name: 'Book' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Increase' }));
    await user.click(within(dialog).getByRole('button', { name: 'Increase' }));
    expect(dialog).toHaveTextContent('₹1,497');
    await user.click(within(dialog).getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ tickets: 3 });
  });

  it.each(['0', '21', '1.5', ''])('will not submit %j tickets', async (value) => {
    fakeApi({ 'GET /api/events': { body: events } });
    const user = renderApp('/', asha);

    await user.click(within(await card('Neon Nights')).getByRole('button', { name: 'Book' }));
    const field = screen.getByLabelText('Number of tickets');
    await user.clear(field);
    if (value) await user.type(field, value);

    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('keeps the dialog open and explains when the server refuses', async () => {
    fakeApi({
      'GET /api/events': { body: events },
      'POST /api/events/1/book': { status: 409, body: { error: 'This event is sold out' } },
    });
    const user = renderApp('/', asha);

    await user.click(within(await card('Neon Nights')).getByRole('button', { name: 'Book' }));
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'This event is sold out',
    );
  });

  it('searches with the chosen filters', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: events },
      'GET /api/events/search': { body: [makeEvent({ id: 9, name: 'Found It' })] },
    });
    const user = renderApp('/', asha);
    await card('Neon Nights');

    await user.type(screen.getByLabelText('Search by name'), 'found');
    await user.click(screen.getByRole('button', { name: 'Concerts' }));
    await user.click(screen.getByText('More filters'));
    await user.type(screen.getByLabelText('Max price'), '900');

    expect(await card('Found It')).toBeInTheDocument();
    const last = calls.at(-1)!.url;
    await waitFor(() => expect(calls.at(-1)!.url).toContain('maxPrice=900'));
    expect(last).toContain('/api/events/search?');
    expect(calls.at(-1)!.url).toContain('name=found');
    expect(calls.at(-1)!.url).toContain('category=concert');
  });

  it('offers a retry when events cannot be loaded', async () => {
    let attempts = 0;
    fakeApi({
      'GET /api/events': () =>
        ++attempts === 1 ? { status: 500, body: { error: 'Something went wrong' } } : { body: events },
    });
    const user = renderApp('/', asha);

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await card('Neon Nights')).toBeInTheDocument();
  });
});

describe('browsing', () => {
  it('opens the event page from a card and can book there', async () => {
    fakeApi({ 'GET /api/events': { body: events } });
    const user = renderApp('/', asha);

    await user.click(within(await card('Neon Nights')).getByRole('link', { name: 'Neon Nights' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Neon Nights' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Book' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('says so when the event does not exist', async () => {
    fakeApi({ 'GET /api/events': { body: events } });
    renderApp('/events/999', asha);

    expect(await screen.findByRole('heading', { name: 'Event not found' })).toBeInTheDocument();
  });

  it('filters in one tap with the price chips, and clears again', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: events },
      'GET /api/events/search': { body: [] },
    });
    const user = renderApp('/', asha);
    await card('Neon Nights');

    await user.click(screen.getByRole('button', { name: 'Under ₹500' }));
    expect(await screen.findByRole('heading', { name: 'No events match' })).toBeInTheDocument();
    expect(calls.at(-1)!.url).toBe('/api/events/search?maxPrice=500');

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await card('Neon Nights')).toBeInTheDocument();
  });

  it.each([
    ['a Wednesday', new Date(2027, 2, 3), '2027-03-06', '2027-03-07'],
    ['a Saturday', new Date(2027, 2, 6), '2027-03-06', '2027-03-07'],
    ['a Sunday', new Date(2027, 2, 7), '2027-03-07', '2027-03-07'],
  ])('works out "this weekend" on %s', (_day, today, from, to) => {
    expect(datePresets(today)[1]).toEqual({ label: 'This weekend', from, to });
  });
});
