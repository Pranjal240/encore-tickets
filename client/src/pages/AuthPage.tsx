import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { request } from '../api';
import { Brand } from '../components/Brand';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormError } from '../components/FormError';
import { useSession } from '../session';
import type { Session } from '../types';

/** Brand above one centred glass panel on the dark art. */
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
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[460px]">
        <div className="mb-8">
          <Brand />
        </div>
        <div className="glass-strong rounded-3xl p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {registering ? 'Create your account' : 'Sign in'}
          </h1>
          <p className="mt-2 mb-6 text-sm text-fog">
            {registering
              ? 'One account to book and manage your tickets.'
              : 'Book seats for concerts, conferences, sport and theatre.'}
          </p>

          {/* Keyed so switching between the two forms starts clean. */}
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
            <Button type="submit" loading={busy} className="min-h-12">
              {registering ? 'Create account' : 'Sign in'}
            </Button>
          </form>

          {!registering && (
            <div className="mt-5 rounded-2xl border border-line bg-white/[0.03] p-4 text-xs text-fog">
              <p className="mb-1.5 font-bold text-white/80">Demo accounts for testing</p>
              <p>
                User: <span className="font-mono text-white/90">asha@example.test</span> ·{' '}
                <span className="font-mono text-white/90">demo1234</span>
              </p>
              <p className="mt-1">
                Admin: <span className="font-mono text-white/90">admin@example.test</span> ·{' '}
                <span className="font-mono text-white/90">change-me-please</span>
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5 text-xs">
            <span className="text-fog">{registering ? 'Already have an account?' : 'New to Encore?'}</span>
            <Link
              to={registering ? '/login' : '/register'}
              onClick={() => setError(undefined)}
              className="py-2 font-bold text-brand-ink hover:underline"
            >
              {registering ? 'Sign in instead' : 'Create an account'}
            </Link>
          </div>
        </div>
        <Link to="/" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-fog hover:text-white">
          <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to home
        </Link>
      </div>
    </main>
  );
}
