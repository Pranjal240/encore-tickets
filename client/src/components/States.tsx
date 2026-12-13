import { AlertCircle, CalendarX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div role="status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="glass overflow-hidden rounded-3xl">
          <div className="skeleton aspect-[16/11] !rounded-none" />
          <div className="p-5">
            <div className="skeleton mb-2 h-6 w-4/5" />
            <div className="skeleton h-4 w-3/5" />
            <div className="mt-5 flex items-center justify-between">
              <div className="skeleton h-7 w-20" />
              <div className="skeleton h-11 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  icon = <CalendarX aria-hidden="true" />,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="glass grid place-items-center gap-3 rounded-[20px] px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl border border-line bg-white/[0.05] text-fog [&_svg]:size-5">
        {icon}
      </span>
      <h2 className="font-extrabold">{title}</h2>
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry(): void }) {
  return (
    <EmptyState title="Could not load this" icon={<AlertCircle aria-hidden="true" />}>
      <p role="alert" className="text-sm text-fog">
        {message}
      </p>
      <Button variant="ghost" onClick={onRetry}>
        Try again
      </Button>
    </EmptyState>
  );
}
