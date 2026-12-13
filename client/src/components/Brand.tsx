import { Ticket } from 'lucide-react';

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
      <span className="grid size-9 place-items-center rounded-lg bg-brand">
        <Ticket className="size-5" aria-hidden="true" />
      </span>
      Encore
    </span>
  );
}
