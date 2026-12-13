import { AlertCircle } from 'lucide-react';

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-brand-ink/30 bg-brand-ink/10 p-4 text-sm">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden="true" />
      {message}
    </p>
  );
}
