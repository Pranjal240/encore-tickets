import { useEffect, useState } from 'react';
import { CATEGORY_META, categoryPhotos, photoUrl } from '../art';
import { CATEGORIES, type Category, type EventItem } from '../types';
import { Poster } from './Poster';

/*
 * Expanding photo panels, adapted from Ride Mitra's hover-expand gallery (originally Skiper UI,
 * https://skiper-ui.com), redone in CSS alone.
 */
export function CategoryPicker({
  selected,
  events,
  onSelect,
}: {
  selected: string;
  events: EventItem[];
  onSelect(category: Category | ''): void;
}) {
  // Each panel moves on to another picture now and then, so the row is never the same twice.
  const [turn, setTurn] = useState(() => new Date().getMinutes());
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setTurn((t) => t + 1), 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="group" aria-label="Category" className="expand-row">
      {CATEGORIES.map((category, i) => {
        const { label, tagline, icon: Icon } = CATEGORY_META[category];
        const photos = categoryPhotos(category);
        const active = selected === category;
        const count = events.filter((event) => event.category === category).length;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            aria-label={label}
            onClick={() => onSelect(active ? '' : category)}
            className="expand-panel group"
          >
            <Poster
              // Staggered, so only one or two panels change on any tick.
              src={photoUrl(photos[Math.floor((turn + i) / 3 + i) % photos.length]!, 800)}
              className="morph-img absolute inset-0 transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
            <span className="relative mt-auto flex w-full items-end gap-3 p-3 md:max-xl:flex-col md:max-xl:items-start md:max-xl:gap-2">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-2xl border border-white/25 ${active ? 'bg-brand' : 'bg-black/60'}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="w-full min-w-0 text-left">
                <span className="block truncate text-sm font-extrabold">{label}</span>
                <span className="block truncate text-xs text-white/70">
                  {count ? `${count} upcoming` : tagline}
                </span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
