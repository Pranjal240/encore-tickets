import { ChevronLeft, ChevronRight } from 'lucide-react';
import { startTransition, useState, ViewTransition } from 'react';
import { artFor } from '../art';
import { PageTitle } from '../components/PageTitle';
import { Poster } from '../components/Poster';
import { ErrorState, SkeletonGrid } from '../components/States';
import { Tile } from '../components/Tile';
import { useResource } from '../hooks';
import type { EventItem } from '../types';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

/** What is on, month by month. */
export function CalendarPage() {
  const { data: events, error, reload } = useResource<EventItem[]>('/api/events');
  const [shift, setShift] = useState(0);
  const [picked, setPicked] = useState<string>();

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!events) return <SkeletonGrid />;

  const byDay = new Map<string, EventItem[]>();
  for (const event of events) {
    const key = dayKey(new Date(event.startsAt));
    byDay.set(key, [...(byDay.get(key) ?? []), event]);
  }

  const today = new Date();
  const month = new Date(today.getFullYear(), today.getMonth() + shift, 1);
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const blanks = (month.getDay() + 6) % 7;
  const days = Array.from({ length }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1));
  // Until a day is picked, show the first one this month that has something on.
  const shownDay =
    days.find((day) => dayKey(day) === picked) ?? days.find((day) => byDay.has(dayKey(day)));
  const shown = shownDay ? (byDay.get(dayKey(shownDay)) ?? []) : [];
  const title = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const move = (by: number) => startTransition(() => setShift((s) => s + by));

  return (
    <>
      <PageTitle number="03" label="Calendar" title="Plan your month">
        Pick a day to see what is on.
      </PageTitle>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-label={title} className="glass rounded-3xl p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <button type="button" aria-label="Previous month" disabled={shift <= 0} onClick={() => move(-1)} className="chip grid size-11 place-items-center !p-0 disabled:opacity-40">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <h2 aria-live="polite" className="text-xl font-extrabold sm:text-2xl">{title}</h2>
            <button type="button" aria-label="Next month" onClick={() => move(1)} className="chip grid size-11 place-items-center !p-0">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div aria-hidden="true" className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-bold text-fog sm:gap-2">
            {WEEKDAYS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>

          <ViewTransition key={shift}>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {Array.from({ length: blanks }, (_, i) => (
                <span key={i} />
              ))}
              {days.map((day) => {
                const on = byDay.get(dayKey(day)) ?? [];
                const selected = shownDay && dayKey(day) === dayKey(shownDay);
                return (
                  <button
                    key={day.getDate()}
                    type="button"
                    disabled={on.length === 0}
                    aria-pressed={Boolean(selected)}
                    aria-label={`${day.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}, ${on.length} ${on.length === 1 ? 'event' : 'events'}`}
                    onClick={() => startTransition(() => setPicked(dayKey(day)))}
                    className="day"
                  >
                    {on[0] && <Poster lazy src={artFor(on[0], 240)} className="absolute inset-0 opacity-55" />}
                    <span className="relative font-mono text-sm font-bold">{day.getDate()}</span>
                    {on.length > 1 && (
                      <span className="relative rounded-full bg-brand px-1.5 text-[10px] font-extrabold">
                        {on.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </ViewTransition>
        </section>

        <section aria-live="polite" className="min-w-0">
          <h2 className="mb-4 text-xl font-extrabold">
            {shownDay
              ? shownDay.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
              : 'Nothing on this month'}
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-2 xl:[&>:only-child]:col-span-2 xl:[&>:only-child_.tile>:first-child]:aspect-[7/8]">
            {shown.map((event) => (
              <div key={event.id} className="morph-in">
                <Tile event={event} from="cal" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
