import { useNow } from '../hooks';

/** Days, hours, minutes and seconds to go; each digit group melts into its next value. */
export function Countdown({ to }: { to: string }) {
  const left = Math.max(0, Math.floor((Date.parse(to) - useNow(1000)) / 1000));
  const parts = [
    ['days', Math.floor(left / 86_400)],
    ['hours', Math.floor(left / 3600) % 24],
    ['mins', Math.floor(left / 60) % 60],
    ['secs', left % 60],
  ] as const;

  return (
    <div role="timer" aria-label="Time until it starts" className="flex gap-2">
      {parts.map(([unit, value]) => (
        <span key={unit} className="glass grid min-w-16 rounded-2xl px-3 py-2 text-center">
          <span key={value} className="tick font-mono text-2xl font-semibold">
            {String(value).padStart(2, '0')}
          </span>
          <span className="text-[10px] font-bold text-fog uppercase">{unit}</span>
        </span>
      ))}
    </div>
  );
}
