import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { asha, fakeApi, makeEvent, renderApp } from './fakeApi';

describe('signing in and registering', () => {
  it('sends visitors without a session to the sign-in form', async () => {
    fakeApi({});
    renderApp('/bookings');

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('registers and lands on the events page', async () => {
    const calls = fakeApi({
      'POST /api/auth/register': { status: 201, body: { token: 't', user: asha } },
      'GET /api/events': { body: [makeEvent()] },
    });
    const user = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha@example.test');
    await user.type(screen.getByLabelText('Password'), 'super-secret-1');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('article', { name: 'Neon Nights' })).toBeInTheDocument();
    expect(calls[0]?.body).toEqual({
      name: 'Asha',
      email: 'asha@example.test',
      password: 'super-secret-1',
    });
  });

  it('fills in a demo account and signs in with it', async () => {
    const calls = fakeApi({
      'POST /api/auth/login': { body: { token: 't', user: asha } },
      'GET /api/events': { body: [makeEvent()] },
    });
    const user = renderApp('/login');

    await user.click(screen.getByRole('button', { name: /asha@example\.test/ }));
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('article', { name: 'Neon Nights' })).toBeInTheDocument();
    expect(calls[0]?.body).toEqual({ email: 'asha@example.test', password: 'demo1234' });
  });

  it("shows the server's reason when signing in fails", async () => {
    fakeApi({ 'POST /api/auth/login': { status: 401, body: { error: 'Incorrect email or password' } } });
    const user = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'asha@example.test');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password');
  });

  it('returns to sign-in when the session has expired', async () => {
    fakeApi({ 'GET /api/events': { status: 401, body: { error: 'Your session has expired' } } });
    renderApp('/', asha);

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(localStorage.getItem('session')).toBeNull();
  });
});

describe('password field', () => {
  it('can be revealed and hidden again', async () => {
    fakeApi({});
    const user = renderApp('/login');
    const password = screen.getByLabelText('Password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
  });
});
