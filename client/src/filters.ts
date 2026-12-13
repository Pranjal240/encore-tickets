import { startTransition } from 'react';
import { useOutletContext } from 'react-router';

export const EMPTY_FILTERS = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};
export type Filters = typeof EMPTY_FILTERS;

export interface Browse {
  filters: Filters;
  setFilters(update: (current: Filters) => Filters): void;
}

/** Held by the layout, so the choices survive a visit to an event page. */
export function useBrowse() {
  const { filters, setFilters } = useOutletContext<Browse>();
  return {
    filters,
    /** For typing: applied immediately, so the caret never lags. */
    type: (changes: Partial<Filters>) => setFilters((f) => ({ ...f, ...changes })),
    /** For one-tap choices: as a transition, so the cards morph into their new places. */
    pick: (changes: Partial<Filters>) => startTransition(() => setFilters((f) => ({ ...f, ...changes }))),
    clear: () => startTransition(() => setFilters(() => EMPTY_FILTERS)),
  };
}

export function searchPath(filters: Filters) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (!value) continue;
    // Dates in the filter bar mean whole local days, converted to UTC for the API.
    if (key === 'from') query.set(key, new Date(`${value}T00:00:00`).toISOString());
    else if (key === 'to') query.set(key, new Date(`${value}T23:59:59.999`).toISOString());
    else query.set(key, value);
  }
  return query.size ? `/api/events/search?${query}` : '/api/events';
}

/** The local calendar day as a date input writes it. */
const day = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function datePresets(today = new Date()) {
  const after = (days: number) =>
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
  const weekday = today.getDay();
  // On a Sunday "this weekend" is just today.
  const saturday = weekday === 0 ? 0 : 6 - weekday;
  const sunday = weekday === 0 ? 0 : saturday + 1;

  return [
    { label: 'Today', from: day(today), to: day(today) },
    { label: 'This weekend', from: day(after(saturday)), to: day(after(sunday)) },
    { label: 'Next 7 days', from: day(today), to: day(after(6)) },
    { label: 'Next 30 days', from: day(today), to: day(after(29)) },
  ];
}

export const PRICE_PRESETS = [
  { label: 'Free', minPrice: '', maxPrice: '0' },
  { label: 'Under ₹500', minPrice: '', maxPrice: '500' },
  { label: '₹500 – ₹1,500', minPrice: '500', maxPrice: '1500' },
  { label: 'Over ₹1,500', minPrice: '1500', maxPrice: '' },
];
