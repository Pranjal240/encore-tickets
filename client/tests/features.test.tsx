import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { artFor, galleryFor, topicOf } from '../src/art';
import { calendarFile } from '../src/ics';
import { CITY_PHOTOS, TOPIC_PHOTOS } from '../src/photos';
import { asha, boss, fakeApi, inDays, makeBooking, makeEvent, renderApp } from './fakeApi';

const mumbai = makeEvent({ id: 1, name: 'Neon Nights', venue: 'Marine Grounds, Mumbai' });
const delhi = makeEvent({ id: 2, name: 'Delhi Derby', category: 'sports', venue: 'Stadium, Delhi' });
const list = { 'GET /api/events': { body: [mumbai, delhi] } };
const card = (name: string) => screen.findByRole('article', { name });

describe('saved events', () => {
  it('keeps a hearted event on the Saved page until it is un-hearted', async () => {
    fakeApi(list);
    const user = renderApp('/', asha);

    await user.click(within(await card('Delhi Derby')).getByRole('button', { name: 'Save Delhi Derby' }));
    await user.click(screen.getByRole('link', { name: 'Saved' }));

    expect(await screen.findByRole('heading', { name: 'Saved events' })).toBeInTheDocument();
    expect(await card('Delhi Derby')).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Neon Nights' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save Delhi Derby' }));
    expect(screen.getByRole('heading', { name: 'Nothing saved yet' })).toBeInTheDocument();
  });
});

describe('city', () => {
  it('narrows the page to the city chosen in the header, and remembers it', async () => {
    const calls = fakeApi({ ...list, 'GET /api/events/search': { body: [delhi] } });
    const user = renderApp('/', asha);
    await card('Neon Nights');

    await user.click(screen.getByRole('button', { name: /^City: All cities/ }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Delhi/ }));

    await waitFor(() => expect(screen.queryByRole('article', { name: 'Neon Nights' })).not.toBeInTheDocument());
    expect(calls.at(-1)!.url).toBe('/api/events/search?venue=Delhi');
    expect(screen.getByRole('button', { name: /^City: Delhi/ })).toBeInTheDocument();
    expect(localStorage.getItem('city')).toBe('Delhi');
  });
});

describe('search from anywhere', () => {
  it('opens with Ctrl K and goes to the first match on Enter', async () => {
    fakeApi(list);
    const user = renderApp('/bookings', asha);

    await user.keyboard('{Control>}k{/Control}');
    await user.type(screen.getByLabelText('Search events, venues or cities'), 'derby');
    await within(screen.getByRole('dialog')).findByRole('link', { name: /Delhi Derby/ });
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { level: 1, name: 'Delhi Derby' })).toBeInTheDocument();
  });
});

describe('calendar', () => {
  it('lists what is on for the picked day', async () => {
    fakeApi({ 'GET /api/events': { body: [makeEvent({ startsAt: inDays(0.001) })] } });
    renderApp('/calendar', asha);

    expect(await screen.findByRole('button', { name: /, 1 event$/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link', { name: /Neon Nights/ })).toHaveAttribute('href', '/events/1');
  });
});

describe('tickets', () => {
  it('shows a ticket with its reference', async () => {
    fakeApi({ 'GET /api/bookings/me': { body: [makeBooking()] } });
    const user = renderApp('/bookings', asha);

    await user.click(await screen.findByRole('button', { name: 'View ticket' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('ENC-000007');
  });
});

describe('admin', () => {
  it('finds an event and starts a copy of it with a blank code', async () => {
    fakeApi(list);
    const user = renderApp('/admin', boss);

    await user.type(await screen.findByLabelText('Find in events'), 'derby');
    expect(screen.queryByRole('listitem', { name: 'Neon Nights' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Duplicate' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByLabelText('Name')).toHaveValue('Delhi Derby');
    expect(within(dialog).getByLabelText('Event code')).toHaveValue('');
  });
});

describe('artwork', () => {
  it('matches the picture to what the event is', () => {
    expect(topicOf({ id: 1, name: 'Sunday Comedy Club', category: 'theatre' })).toBe('comedy');
    expect(topicOf({ id: 1, name: 'T20 Premier League Night', category: 'sports' })).toBe('cricket');
    expect(topicOf({ id: 1, name: 'Sunrise 10K Run', category: 'sports' })).toBe('running');
  });

  it('gives neighbouring events different pictures, and a gallery without the poster', () => {
    const jazz = (id: number) => ({ id, name: 'Jazz night', category: 'concert' as const });

    expect(artFor(jazz(1))).not.toBe(artFor(jazz(2)));
    // One large plus four small fills the mosaic with no gap at any width.
    expect(galleryFor(jazz(1))).toHaveLength(5);
    expect(galleryFor(jazz(1)).some((photo) => artFor(jazz(1)).includes(photo))).toBe(false);
  });

  it('never lists a photo twice within a pool', () => {
    for (const pool of [...Object.values(TOPIC_PHOTOS), ...Object.values(CITY_PHOTOS)]) {
      expect(new Set(pool).size).toBe(pool.length);
    }
  });
});

describe('calendar file', () => {
  it('writes UTC times and escapes the text', () => {
    const file = calendarFile(
      { id: 4, name: 'Jazz; live, loud', venue: 'The Loft, Goa', startsAt: '2027-03-01T14:00:00.000Z' },
      new Date('2027-01-01T00:00:00.000Z'),
    );

    expect(file).toContain('DTSTART:20270301T140000Z');
    expect(file).toContain('DTEND:20270301T160000Z');
    expect(file).toContain('SUMMARY:Jazz\\; live\\, loud');
    expect(file).toContain('LOCATION:The Loft\\, Goa');
  });
});
