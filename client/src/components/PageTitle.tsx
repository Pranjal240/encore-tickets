import type { ReactNode } from 'react';

export function PageTitle({
  number,
  label,
  title,
  level = 1,
  children,
}: {
  number: string;
  label: string;
  title: string;
  level?: 1 | 2;
  children?: ReactNode;
}) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <header className="mb-8 grid gap-x-10 gap-y-3 sm:mb-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,6fr)_minmax(0,3.6fr)] lg:items-end">
      <p className="eyebrow flex items-baseline gap-3 !text-fog lg:self-start lg:pt-3">
        <span className="font-mono text-brand-ink">{number}</span>
        <span>{label}</span>
      </p>
      <Heading className="text-[clamp(2rem,4.3vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
        {title}
      </Heading>
      {children && <div className="text-fog lg:justify-self-end lg:pb-1.5">{children}</div>}
    </header>
  );
}
