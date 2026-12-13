import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../src/App';

export interface Call {
  method: string;
  url: string;
  body: unknown;
}

type Reply = { status?: number; body?: unknown };

/** Stands in for the network: replies by "METHOD /path" and records every call. */
export function fakeApi(routes: Record<string, Reply | ((call: Call) => Reply)>) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const call = {
      method: init.method ?? 'GET',
      url,
      body: init.body ? JSON.parse(init.body as string) : undefined,
    };
    calls.push(call);
    const route = routes[`${call.method} ${url.split('?')[0]}`];
    const { status = 200, body = null } =
      (typeof route === 'function' ? route(call) : route) ?? { status: 404 };
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  return calls;
}

export const asha = { id: 1, name: 'Asha', email: 'asha@example.test', role: 'user' as const };
export const boss = { id: 2, name: 'Boss', email: 'boss@example.test', role: 'admin' as const };

export function renderApp(path = '/', user?: typeof asha | typeof boss) {
  if (user) localStorage.setItem('session', JSON.stringify({ token: 'test-token', user }));
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

export function makeEvent(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    code: 'NEON-01',
    name: 'Neon Nights',
    venue: 'Marine Grounds',
    category: 'concert',
    startsAt: inDays(10),
    price: 499,
    seatsAvailable: 20,
    ...overrides,
  };
}

export function makeBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    tickets: 2,
    unitPrice: 499,
    totalPrice: 998,
    status: 'confirmed',
    bookedAt: inDays(-1),
    canCancel: true,
    event: makeEvent(),
    ...overrides,
  };
}

export { inDays };
