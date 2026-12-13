import { useEffect, useState } from 'react';

/** Rolls up to `value` when it first appears. */
export function CountUp({ value, format = String }: { value: number; format?(n: number): string }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value);
    let frame = 0;
    const began = performance.now();
    const step = (time: number) => {
      const progress = Math.min(1, (time - began) / 900);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{format(shown)}</>;
}
