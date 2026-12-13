import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link } from 'react-router';
import { request } from '../api';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormError } from '../components/FormError';
import { Brand } from '../components/Layout';
import { useSession } from '../session';
import type { Session } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { signIn } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(undefined);
    try {
      signIn(await request<Session>('POST', `/api/auth/${mode}`, { body }));
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl items-center gap-10 px-4 py-10 md:grid-cols-2">
      <section className="rise">
        <Brand />
        <p className="mt-6 font-display text-4xl leading-none font-extrabold sm:text-6xl">
          The lights go down.
          <span className="block text-brand-ink">Be in the room.</span>
        </p>
        <p className="mt-4 max-w-md text-fog">
          Concerts, conferences, matches and theatre. Pick your event, choose your tickets, done.
        </p>
      </section>

      <section className="glass rise p-6 sm:p-8" style={{ '--i': 2 } as CSSProperties}>
        <h1 className="mb-6 text-3xl font-extrabold">
          {registering ? 'Create your account' : 'Sign in'}
        </h1>
        <form key={mode} onSubmit={submit} className="grid gap-4">
          {registering && <Field label="Name" name="name" autoComplete="name" required maxLength={80} />}
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            required
            minLength={registering ? 8 : undefined}
          />
          {registering && <p className="-mt-2 text-xs text-fog">At least 8 characters.</p>}
          <FormError message={error} />
          <Button type="submit" loading={busy}>
            {registering ? 'Create account' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-fog">
          {registering ? 'Already have an account?' : 'New here?'}{' '}
          <Link
            to={registering ? '/login' : '/register'}
            onClick={() => setError(undefined)}
            className="font-bold text-brand-ink underline-offset-4 hover:underline"
          >
            {registering ? 'Sign in instead' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
