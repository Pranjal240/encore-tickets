import { ArrowRight, Check } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { Brand } from '../components/Brand';
import { PageTitle } from '../components/PageTitle';

/** Delay step for the staggered entrance. */
const nth = (i: number) => ({ '--i': i }) as CSSProperties;

const INDEX = ['Concerts', 'Conferences', 'Sport', 'Theatre'];

const PROMISES = [
  'Seats left are shown on every event',
  'You see the total before you confirm',
  'Cancel before the start and your seats go back',
];

const STEPS = [
  ['01', 'Find an event', 'Search by name or venue, then narrow by category, date and price.'],
  ['02', 'Book your seats', 'Choose how many, check the total and confirm. The price you paid is kept.'],
  ['03', 'Change your mind', 'Open My Bookings and cancel any time until the event starts.'],
];

const ORGANISER = [
  'Create events with a venue, date, price and seat count',
  'Add seats when demand grows',
  'Delete an event and its upcoming bookings are marked cancelled',
];

export function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-black/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Brand />
          <nav aria-label="Account" className="flex gap-2">
            <Link to="/login" className="btn btn-ghost !px-4">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-primary !px-4 max-[22.5rem]:!hidden">
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="flex flex-col gap-10 py-10 sm:py-14 lg:min-h-[calc(100svh-4.25rem)] lg:justify-between">
          <h1 className="hero-up mx-auto max-w-2xl text-center text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-balance">
            Book your seat <span className="text-brand-ink">before the lights go down.</span>
          </h1>

          <div>
            <p
              aria-hidden="true"
              className="hero-up text-center text-[clamp(4.5rem,23vw,17rem)] leading-[0.85] font-extrabold tracking-[-0.065em] uppercase select-none"
              style={nth(1)}
            >
              Encore
            </p>
            <ul className="mt-6 grid grid-cols-2 border-y border-line lg:grid-cols-4">
              {INDEX.map((name, i) => (
                <li
                  key={name}
                  className="hero-up border-line px-3 py-4 sm:px-5 [&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0"
                  style={nth(2 + i)}
                >
                  <span className="block font-mono text-[11px] font-semibold text-fog">0{i + 1}</span>
                  <span className="block font-extrabold">{name}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-up grid items-center gap-6 lg:grid-cols-[1fr_1.1fr_1fr]" style={nth(6)}>
            <p className="max-w-md text-fog">
              Tickets for live events in one place. Find what is on, book in a few taps and keep track of
              every booking.
            </p>
            <div className="flex flex-wrap gap-3 lg:justify-center">
              <Link to="/register" className="btn btn-primary !min-h-12">
                Create an account <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href="#how" className="btn btn-ghost !min-h-12">
                How it works
              </a>
            </div>
            <ul className="space-y-2 text-sm font-semibold text-fog lg:justify-self-end">
              {PROMISES.map((text) => (
                <li key={text} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-mint" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className="scroll-mt-24 py-14 sm:py-24">
          <PageTitle level={2} number="01" label="How it works" title="Three steps to your seat">
            No queue and no printouts. Your bookings stay in your account.
          </PageTitle>
          <ol className="grid border-y border-line md:grid-cols-3 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
            {STEPS.map(([number, title, text]) => (
              <li key={number} className="py-8 md:px-8 md:first:pl-0 md:last:pr-0">
                <span className="font-mono text-sm font-semibold text-brand-ink">{number}</span>
                <h3 className="mt-8 text-2xl font-extrabold tracking-tight">{title}</h3>
                <p className="mt-2 text-fog">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="py-14 sm:py-24">
          <PageTitle level={2} number="02" label="Organisers" title="Run the box office from one screen">
            Admin accounts get a Manage tab.
          </PageTitle>
          <ul className="glass divide-y divide-line rounded-[20px]">
            {ORGANISER.map((text) => (
              <li key={text} className="flex items-center gap-4 p-5 text-lg font-bold sm:px-6">
                <Check className="size-4 shrink-0 text-brand-ink" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line bg-black/85">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <Brand />
          <p className="text-sm text-fog">Event ticket booking, built with React, Express and SQLite.</p>
        </div>
      </footer>
    </>
  );
}
