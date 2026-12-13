import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { asha, boss, fakeApi, makeEvent, renderApp } from './fakeApi';

const list = { 'GET /api/events': { body: [makeEvent()] } };
const row = () => screen.findByRole('listitem', { name: 'Neon Nights' });

describe('admin area', () => {
  it('is hidden from regular users', async () => {
    fakeApi(list);
    renderApp('/admin', asha);

    expect(await screen.findByRole('article', { name: 'Neon Nights' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Manage' })).not.toBeInTheDocument();
  });

  it('creates an event', async () => {
    const calls = fakeApi({ ...list, 'POST /api/events': { status: 201, body: makeEvent() } });
    const user = renderApp('/admin', boss);

    await user.click(await screen.findByRole('button', { name: 'New event' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Event code'), 'JAZZ-1');
    await user.type(within(dialog).getByLabelText('Name'), 'Blue Hour');
    await user.type(within(dialog).getByLabelText('Venue'), 'The Loft');
    await user.selectOptions(within(dialog).getByLabelText('Category'), 'theatre');
    await user.type(within(dialog).getByLabelText('Date and time'), '2030-05-01T19:30');
    await user.type(within(dialog).getByLabelText('Ticket price (₹)'), '750');
    await user.type(within(dialog).getByLabelText('Seats available'), '80');
    await user.click(within(dialog).getByRole('button', { name: 'Create event' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({
      code: 'JAZZ-1',
      name: 'Blue Hour',
      venue: 'The Loft',
      category: 'theatre',
      startsAt: new Date('2030-05-01T19:30').toISOString(),
      price: 750,
      seatsAvailable: 80,
    });
  });

  it('edits an event without overwriting the live seat count', async () => {
    const calls = fakeApi({ ...list, 'PUT /api/events/1': { body: makeEvent() } });
    const user = renderApp('/admin', boss);

    await user.click(within(await row()).getByRole('button', { name: 'Edit' }));
    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Neon Days');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const body = calls.find((c) => c.method === 'PUT')?.body;
    expect(body).toMatchObject({ name: 'Neon Days', code: 'NEON-01' });
    expect(body).not.toHaveProperty('seatsAvailable');
  });

  it('shows why an event could not be saved', async () => {
    fakeApi({
      ...list,
      'PUT /api/events/1': { status: 409, body: { error: 'Event code X is already in use' } },
    });
    const user = renderApp('/admin', boss);

    await user.click(within(await row()).getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'already in use',
    );
  });

  it('adds seats', async () => {
    const calls = fakeApi({ ...list, 'POST /api/events/1/add-seats': { body: makeEvent() } });
    const user = renderApp('/admin', boss);

    await user.click(within(await row()).getByRole('button', { name: 'Add seats' }));
    await user.type(screen.getByLabelText('Seats to add'), '50');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ seats: 50 });
  });

  it('deletes an event only after confirmation', async () => {
    const calls = fakeApi({ ...list, 'DELETE /api/events/1': { status: 204 } });
    const user = renderApp('/admin', boss);

    await user.click(within(await row()).getByRole('button', { name: 'Delete' }));
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    await waitFor(() => expect(calls.some((c) => c.method === 'DELETE')).toBe(true));
  });
});
