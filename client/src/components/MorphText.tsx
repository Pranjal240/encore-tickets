import { useId } from 'react';

/**
 * Words melting into one another, from the portfolio's MorphText: a blur crossfade pushed through an
 * alpha threshold. The keyframes give each word a quarter of the loop, so it takes exactly four.
 */
export function MorphText({
  words,
  seconds = 2.6,
  className = '',
}: {
  words: [string, string, string, string];
  seconds?: number;
  className?: string;
}) {
  const filter = `goo-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <span className={`inline-block align-bottom ${className}`}>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={filter}>
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 25 -9"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true" className="grid" style={{ filter: `url(#${filter})` }}>
        {words.map((word, i) => (
          <span
            key={word}
            className="morph-word col-start-1 row-start-1 whitespace-nowrap"
            style={{
              animationDuration: `${seconds * words.length}s`,
              animationDelay: `${(i - 0.4) * seconds}s`,
            }}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
