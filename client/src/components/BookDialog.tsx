import { Minus, Plus } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { formatDateTime, formatMoney } from '../format';
import { useSession } from '../session';
import type { EventItem } from '../types';
import { Button } from './Button';
import { FormError } from './FormError';
import { Modal } from './Modal';

export function BookDialog({
  event,
  onClose,
  onChanged,
}: {
  event: EventItem;
  onClose(): void;
  onChanged(): void;
}) {
  const { api } = useSession();
  const [value, setValue] = useState('1');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const inputId = useId();

  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable;
  const step = (delta: number) =>
    setValue(String(Math.min(event.seatsAvailable, Math.max(1, Math.trunc(tickets || 0) + delta))));

  async function submit(submitted: FormEvent) {
    submitted.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(undefined);
    try {
      await api('POST', `/api/events/${event.id}/book`, { tickets });
      toast.success(`Booked ${tickets} for ${event.name}`);
      onClose();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
    // Either way the seat count may have moved.
    onChanged();
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="mb-5 text-sm text-fog">
        {formatDateTime(event.startsAt)} · {event.venue}
      </p>
      <form onSubmit={submit} noValidate className="grid gap-4">
        <div>
          <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold text-fog">
            Number of tickets
          </label>
          <div className="flex gap-2">
            <Button variant="ghost" aria-label="Decrease" onClick={() => step(-1)}>
              <Minus className="size-4" aria-hidden="true" />
            </Button>
            <input
              id={inputId}
              className="field text-center text-xl font-bold tabular-nums"
              type="number"
              inputMode="numeric"
              min={1}
              max={event.seatsAvailable}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-invalid={!valid}
            />
            <Button variant="ghost" aria-label="Increase" onClick={() => step(1)}>
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <p className={`mt-1.5 text-xs ${valid ? 'text-fog' : 'text-brand-ink'}`}>
            Choose a whole number from 1 to {event.seatsAvailable}.
          </p>
        </div>
        <p className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
          <span className="text-fog">Total</span>
          <span className="font-display text-3xl font-extrabold tabular-nums">
            {valid ? formatMoney(tickets * event.price) : '—'}
          </span>
        </p>
        <FormError message={error} />
        <Button type="submit" loading={busy} disabled={!valid}>
          Confirm booking
        </Button>
      </form>
    </Modal>
  );
}
