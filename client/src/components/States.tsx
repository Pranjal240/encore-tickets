import type { ReactNode } from 'react';
import { Button } from './Button';

/** Loading placeholder shaped like the ticket cards it stands in for. */
export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="glass p-5">
          <div className="skeleton mb-4 h-5 w-24" />
          <div className="skeleton mb-3 h-7 w-4/5" />
          <div className="skeleton mb-2 h-4 w-3/5" />
          <div className="skeleton mb-6 h-4 w-2/5" />
          <div className="flex items-center justify-between">
            <div className="skeleton h-8 w-20" />
            <div className="skeleton h-11 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="glass rise grid place-items-center gap-3 px-6 py-16 text-center">
      <h2 className="text-xl font-extrabold">{title}</h2>
      {children}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry(): void }) {
  return (
    <Notice title="Could not load this">
      <p role="alert" className="text-fog">
        {message}
      </p>
      <Button variant="ghost" onClick={onRetry}>
        Try again
      </Button>
    </Notice>
  );
}
