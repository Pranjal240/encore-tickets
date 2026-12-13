import { CalendarDays, IndianRupee, MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import { datePresets, PRICE_PRESETS, useBrowse } from '../filters';
import { Field } from './Field';

export type Sort = 'soonest' | 'cheapest' | 'priciest';

function Chips({
  label,
  icon,
  options,
}: {
  label: string;
  icon: ReactNode;
  options: { label: string; active: boolean; toggle(): void }[];
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2 max-md:shrink-0">
      <span className="text-brand-ink [&_svg]:size-4">{icon}</span>
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.active}
          onClick={option.toggle}
          className="chip"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Search, one-tap chips, and the precise fields behind "More filters". All drive the same state. */
export function FilterBar({
  cities,
  sort,
  onSort,
}: {
  cities: string[];
  sort: Sort;
  onSort(sort: Sort): void;
}) {
  const { filters, type, pick, clear } = useBrowse();
  const bind = (key: keyof typeof filters) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => type({ [key]: e.target.value }),
  });

  return (
    <form
      role="search"
      aria-label="Filter events"
      onSubmit={(e) => e.preventDefault()}
      className="glass mb-8 grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3xl p-3 sm:p-4"
    >
      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search by name</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fog"
            aria-hidden="true"
          />
          <input type="search" className="field !pl-11" placeholder="Search by name, try “jazz”" {...bind('name')} />
        </label>
        <select
          aria-label="Sort by"
          className="field !w-auto max-[30rem]:!w-full"
          value={sort}
          onChange={(e) => onSort(e.target.value as Sort)}
        >
          <option value="soonest">Soonest first</option>
          <option value="cheapest">Price: low to high</option>
          <option value="priciest">Price: high to low</option>
        </select>
      </div>

      <div className="chip-rail">
        <Chips
          label="Date"
          icon={<CalendarDays aria-hidden="true" />}
          options={datePresets().map(({ label, from, to }) => {
            const active = filters.from === from && filters.to === to;
            return { label, active, toggle: () => pick(active ? { from: '', to: '' } : { from, to }) };
          })}
        />
        <Chips
          label="Price"
          icon={<IndianRupee aria-hidden="true" />}
          options={PRICE_PRESETS.map(({ label, minPrice, maxPrice }) => {
            const active = filters.minPrice === minPrice && filters.maxPrice === maxPrice;
            return {
              label,
              active,
              toggle: () => pick(active ? { minPrice: '', maxPrice: '' } : { minPrice, maxPrice }),
            };
          })}
        />
        {cities.length > 1 && (
          <Chips
            label="City"
            icon={<MapPin aria-hidden="true" />}
            options={cities.map((city) => {
              const active = filters.venue === city;
              return { label: city, active, toggle: () => pick({ venue: active ? '' : city }) };
            })}
          />
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <details className="min-w-0 flex-1">
          <summary className="chip inline-flex cursor-pointer list-none items-center gap-2">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" /> More filters
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div className="col-span-2 md:col-span-1">
              <Field label="Venue" {...bind('venue')} />
            </div>
            <Field label="From" type="date" {...bind('from')} />
            <Field label="To" type="date" {...bind('to')} />
            <Field label="Min price" type="number" min={0} inputMode="decimal" {...bind('minPrice')} />
            <Field label="Max price" type="number" min={0} inputMode="decimal" {...bind('maxPrice')} />
          </div>
        </details>
        {Object.values(filters).some(Boolean) && (
          <button type="button" onClick={clear} className="chip inline-flex items-center gap-2">
            <RotateCcw className="size-3.5" aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>
    </form>
  );
}
