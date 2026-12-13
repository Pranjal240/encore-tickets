import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { request } from '../api';
import { photoUrl } from '../art';
import { TOPIC_PHOTOS } from '../photos';
import { Brand } from '../components/Brand';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { FormError } from '../components/FormError';
import { MorphText } from '../components/MorphText';
import { useSession } from '../session';
import type { Session } from '../types';

const SLIDES = Object.values(TOPIC_PHOTOS).map((pool) => pool[1]!);

/** Kept in step with server/src/seed.ts and server/.env. */
const DEMO_ACCOUNTS = [
  ['User', 'asha@example.test', 'demo1234'],
  ['Admin', 'admin@example.test', 'admin1234'],
] as const;

/** A new picture every few seconds, melting over the last. */
function Slides() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * SLIDES.length));
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <img
      key={index}
      src={photoUrl(SLIDES[index]!, 1400)}
      alt=""
      className="morph-in absolute inset-0 size-full object-cover"
    />
  );
}

/** The form on one side; on wide screens changing photos and the morphing headline on the other. */
export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { signIn } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';

  const form = useRef<HTMLFormElement>(null);

  function fill(email: string, password: string) {
    const inputs = form.current!.elements;
    (inputs.namedItem('email') as HTMLInputElement).value = email;
    (inputs.namedItem('password') as HTMLInputElement).value = password;
    setError(undefined);
  }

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
    <main className="flex min-h-dvh items-center justify-center gap-6 p-4 lg:p-6">
      <div className="relative hidden flex-1 self-stretch overflow-hidden rounded-[2rem] border border-line lg:block">
        <Slides />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/20 to-transparent" />
        <p className="absolute inset-x-0 bottom-0 p-10 text-5xl leading-tight font-extrabold tracking-tight">
          Your seat for
          <br />
          <MorphText words={['concerts', 'matches', 'plays', 'summits']} className="text-brand-ink" />
        </p>
      </div>
      <div className="w-full max-w-[460px] lg:px-6">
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
          <form key={mode} ref={form} onSubmit={submit} className="grid gap-4">
            {registering && <Field label="Name" name="name" autoComplete="name" required maxLength={80} />}
            {/* "username" is what password managers look for when saving an account. */}
            <Field label="Email" name="email" type="email" autoComplete="username" spellCheck={false} required />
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
            <div className="mt-5 rounded-2xl border border-line bg-white/[0.03] p-3 text-xs text-fog">
              <p className="mb-2 px-1 font-bold text-white/80">Demo accounts. Tap one to fill it in.</p>
              <div className="grid gap-2">
                {DEMO_ACCOUNTS.map(([role, email, password]) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => fill(email, password)}
                    className="min-h-11 cursor-pointer rounded-xl border border-line px-3 py-2 text-left transition-colors hover:border-white/40 hover:bg-white/5"
                  >
                    <span className="block font-bold text-white/80">{role}</span>
                    <span className="block font-mono break-all text-white/90">
                      {email} · {password}
                    </span>
                  </button>
                ))}
              </div>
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
