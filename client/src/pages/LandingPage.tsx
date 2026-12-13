import { Armchair, ArrowRight, CalendarPlus, Check, Copy, Search, Ticket, Trash2, Undo2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { CATEGORY_META, categoryPhotos, cityPhoto, photoUrl } from '../art';
import { Brand } from '../components/Brand';
import { MorphText } from '../components/MorphText';
import { PageTitle } from '../components/PageTitle';
import { Poster } from '../components/Poster';
import { CITY_PHOTOS, TOPIC_PHOTOS } from '../photos';
import { CATEGORIES } from '../types';

/** Delay step for the staggered entrance. */
const nth = (i: number) => ({ '--i': i }) as CSSProperties;

/** Six columns of five pictures, a different topic for every tile, reshuffled on each visit. */
function wall(turn: number) {
  const pools = Object.values(TOPIC_PHOTOS);
  return Array.from({ length: 6 }, (_, column) =>
    Array.from({ length: 5 }, (_, row) => {
      const n = column * 5 + row;
      const pool = pools[(n + turn) % pools.length]!;
      return pool[(n + turn) % pool.length]!;
    }),
  );
}
const WALL = wall(Math.floor(Math.random() * 97));

const PROMISES = [
  'Seats left are shown on every event',
  'You see the total before you confirm',
  'Cancel before the start and your seats go back',
];

const STEPS = [
  [Search, 'Find an event', 'Search by name or venue, then narrow by category, date and price.'],
  [Ticket, 'Book your seats', 'Choose how many, check the total and confirm. The price you paid is kept.'],
  [Undo2, 'Change your mind', 'Open My Bookings and cancel any time until the event starts.'],
] as const;

const ORGANISER = [
  [CalendarPlus, 'Create events with a venue, date, price and seat count', 'They appear in search and the calendar straight away.'],
  [Armchair, 'Add seats when demand grows', 'Top up a sold-out event without touching anything else.'],
  [Copy, 'Edit, duplicate and search your events', 'Copy an old event to set up the next one.'],
  [Trash2, 'Delete an event and its upcoming bookings are marked cancelled', 'Bookings stay in each person\u2019s history.'],
] as const;

export function LandingPage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-black/85">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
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

      <main>
        <section className="relative isolate flex min-h-[calc(100svh-4.25rem)] items-center justify-center overflow-hidden px-4 py-14">
          <div aria-hidden="true" className="wall absolute inset-0 -z-20 grid grid-cols-3 gap-3 px-3 lg:grid-cols-6">
            {WALL.map((column, i) => (
              <div key={i} className={`overflow-hidden ${i > 2 ? 'max-lg:hidden' : ''}`}>
                <div>
                  {[...column, ...column].map((photo, j) => (
                    <div key={j} className="pb-3">
                      <Poster src={photoUrl(photo, 500)} className="aspect-[3/4] rounded-3xl" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(0_0_0/0.93),rgb(0_0_0/0.55)_75%)]" />

          <div className="w-full text-center">
            <h1 className="hero-up mx-auto max-w-2xl text-[clamp(1.6rem,3.4vw,3rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-balance">
              Book your seat <span className="text-brand-ink">before the lights go down.</span>
            </h1>
            <p
              className="hero-up my-6 text-center text-[clamp(2.75rem,13vw,12rem)] leading-[1.05] font-extrabold tracking-[-0.05em] uppercase select-none"
              style={nth(1)}
            >
              <MorphText words={['Concerts', 'Matches', 'Theatre', 'Summits']} />
            </p>
            <p className="hero-up mx-auto max-w-md text-white/80" style={nth(2)}>
              Tickets for live events in one place. Find what is on, book in a few taps and keep track
              of every booking.
            </p>
            <div className="hero-up mt-7 flex flex-wrap justify-center gap-3" style={nth(3)}>
              <Link to="/register" className="btn btn-primary !min-h-12">
                Create an account <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href="#how" className="btn btn-ghost !min-h-12">
                How it works
              </a>
            </div>
            <ul className="hero-up mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-white/80" style={nth(4)}>
              {PROMISES.map((text) => (
                <li key={text} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-mint" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="px-4 sm:px-6 lg:px-10">
          <section className="py-14 sm:py-20">
            <h2 className="reveal mb-6 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Something for every evening
            </h2>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
              {CATEGORIES.map((category, i) => {
                const { label, tagline, icon: Icon } = CATEGORY_META[category];
                // Two by two, then one across the full width, until all five fit in a row.
                const wide = i === CATEGORIES.length - 1;
                return (
                  <li key={category} className={`reveal ${wide ? 'col-span-2 lg:col-span-1' : ''}`}>
                    <Link to="/register" className="group block">
                      <div className="tile relative overflow-hidden rounded-3xl border border-line">
                        <Poster
                          lazy
                          src={photoUrl(categoryPhotos(category)[i + 2]!, 700)}
                          className={`${wide ? 'aspect-[2/1]' : 'aspect-[3/4] sm:aspect-[4/3]'} transition-transform duration-700 group-hover:scale-110 lg:aspect-[3/4]`}
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/90 to-transparent" />
                        <span className="absolute inset-x-0 bottom-0 p-4">
                          <Icon className="mb-2 size-6 text-brand-ink" aria-hidden="true" />
                          <span className="block text-lg font-extrabold">{label}</span>
                          <span className="block text-sm text-white/70">{tagline}</span>
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="py-14">
            <h2 className="reveal mb-6 text-3xl font-extrabold tracking-tight sm:text-5xl">Across India</h2>
            <ul className="rail rail-wide">
              {Object.keys(CITY_PHOTOS).map((city) => (
                <li key={city} className="relative overflow-hidden rounded-3xl">
                  <Poster lazy src={cityPhoto(city, 600)} className="aspect-[4/5]" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/85 to-transparent" />
                  <span className="absolute bottom-4 left-4 text-xl font-extrabold">{city}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="how" className="scroll-mt-24 py-14 sm:py-24">
            <PageTitle level={2} number="01" label="How it works" title="Three steps to your seat">
              No queue and no printouts. Your bookings stay in your account.
            </PageTitle>
            <ol className="grid gap-4 md:grid-cols-3">
              {STEPS.map(([Icon, title, text]) => (
                <li key={title} className="glass reveal rounded-3xl p-7">
                  <span className="morph-blob grid size-16 place-items-center bg-brand/20 text-brand-ink">
                    <Icon className="size-7" aria-hidden="true" />
                  </span>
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
            <div className="grid gap-4 lg:grid-cols-2">
              <Poster lazy src={photoUrl(TOPIC_PHOTOS.conference[1]!, 1200)} className="reveal min-h-64 rounded-3xl" />
              {/* The rows share the picture's height, so no part of the card is left blank. */}
              <ul className="glass flex flex-col divide-y divide-line rounded-3xl">
                {ORGANISER.map(([Icon, text, detail]) => (
                  <li key={text} className="flex flex-1 items-center gap-4 p-5 sm:gap-5 sm:px-8">
                    <span className="morph-blob grid size-12 shrink-0 place-items-center bg-brand/15 text-brand-ink">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-base font-bold sm:text-lg">{text}</span>
                      <span className="mt-1 block text-sm text-fog">{detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-line bg-black/85">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-10">
          <Brand />
          <p className="text-sm text-fog">
            Event ticket booking, built with React, Express and SQLite. Photos from Unsplash; category
            picker adapted from Skiper UI.
          </p>
        </div>
      </footer>
    </>
  );
}
