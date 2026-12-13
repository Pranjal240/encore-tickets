import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, renderApp } from './fakeApi';

describe('landing page', () => {
  it('introduces the product to visitors without asking them to sign in', () => {
    const calls = fakeApi({});
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: /book your seat/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /three steps/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(calls).toHaveLength(0);
  });

  it('leads to sign-up from its main button', async () => {
    fakeApi({});
    const user = renderApp('/');

    await user.click(screen.getAllByRole('link', { name: 'Create an account' })[0]!);

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
  });

  it('can be reached again from the sign-in form', async () => {
    fakeApi({});
    const user = renderApp('/login');

    await user.click(screen.getByRole('link', { name: 'Back to home' }));

    expect(screen.getByRole('heading', { level: 1, name: /book your seat/i })).toBeInTheDocument();
  });
});
