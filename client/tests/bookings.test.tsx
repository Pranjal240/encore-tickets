import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { asha, fakeApi, makeBooking, makeEvent, renderApp } from './fakeApi';

describe('My Bookings', () => {
  it('offers cancel only on bookings that can still be cancelled', async () => {
    fakeApi({
      'GET /api/bookings/me': {
        body: [
          makeBooking(),
          makeBooking({ id: 8, status: 'cancelled', canCancel: false, event: makeEvent({ name: 'Old Gig' }) }),
        ],
      },
    });
    renderApp('/bookings', asha);

    const open = await screen.findByRole('article', { name: 'Neon Nights' });
    const closed = screen.getByRole('article', { name: 'Old Gig' });
    expect(within(open).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
    expect(within(closed).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
    expect(closed).toHaveTextContent('Cancelled');
  });

  it('asks before cancelling, then refreshes the list', async () => {
    let cancelled = false;
    const calls = fakeApi({
      'GET /api/bookings/me': () => ({
        body: [makeBooking(cancelled ? { status: 'cancelled', canCancel: false } : {})],
      }),
      'POST /api/bookings/7/cancel': () => {
        cancelled = true;
        return { body: {} };
      },
    });
    const user = renderApp('/bookings', asha);

    await user.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    expect(calls.some((c) => c.method === 'POST')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Yes, cancel' }));

    const card = screen.getByRole('article', { name: 'Neon Nights' });
    expect(await within(card).findByText('Cancelled')).toBeInTheDocument();
  });

  it('says so when there are no bookings yet', async () => {
    fakeApi({ 'GET /api/bookings/me': { body: [] } });
    renderApp('/bookings', asha);

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });
});
