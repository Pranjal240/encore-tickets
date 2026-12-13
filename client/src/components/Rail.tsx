import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';

/** A swipeable row with arrow buttons, on native scroll snapping. */
export function Rail({
  title,
  icon,
  children,
  wide,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const move = (direction: 1 | -1) => {
    const el = track.current!;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <section aria-labelledby={headingId} className="reveal mt-12 min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={headingId} className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
          <span className="text-brand-ink [&_svg]:size-6">{icon}</span>
          {title}
        </h2>
        <div className="flex gap-2 max-sm:hidden">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={`Scroll ${title} ${direction < 0 ? 'back' : 'forward'}`}
              onClick={() => move(direction)}
              className="chip grid size-11 place-items-center !p-0"
            >
              {direction < 0 ? (
                <ChevronLeft className="size-5" aria-hidden="true" />
              ) : (
                <ChevronRight className="size-5" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </div>
      <div ref={track} className={`rail ${wide ? 'rail-wide' : ''}`}>
        {children}
      </div>
    </section>
  );
}
