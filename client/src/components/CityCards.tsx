import { cityOf, cityPhoto } from '../art';
import type { EventItem } from '../types';
import { Poster } from './Poster';

/** Every city with something on, as a photo to tap. */
export function CityCards({
  events,
  selected,
  onSelect,
}: {
  events: EventItem[];
  selected: string;
  onSelect(city: string): void;
}) {
  const counts = new Map<string, number>();
  for (const event of events) counts.set(cityOf(event.venue), (counts.get(cityOf(event.venue)) ?? 0) + 1);

  return (
    <>
      {[...counts].sort().map(([city, count]) => (
        <button
          key={city}
          type="button"
          aria-pressed={selected === city}
          onClick={() => onSelect(selected === city ? '' : city)}
          className="city-card group"
        >
          <Poster
            lazy
            src={cityPhoto(city, 500)}
            className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
          />
          <span className="absolute inset-0 bg-linear-to-t from-black/90 to-transparent" />
          <span className="relative mt-auto block p-4 text-left">
            <span className="block text-lg font-extrabold">{city}</span>
            <span className="block text-xs text-white/70">
              {count} {count === 1 ? 'event' : 'events'}
            </span>
          </span>
        </button>
      ))}
    </>
  );
}
