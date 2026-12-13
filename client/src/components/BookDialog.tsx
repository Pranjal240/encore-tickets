import { CircleCheck, Minus, Plus } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { artFor } from '../art';
import { formatDateTime, formatMoney } from '../format';
import { useSession } from '../session';
import type { EventItem } from '../types';
import { Button } from './Button';
import { Confetti } from './Confetti';
import { FormError } from './FormError';
import { Modal } from './Modal';
import { Poster } from './Poster';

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
  const [raw, setRaw] = useState('1');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState(0);
  const inputId = useId();

  const count = Number(raw);
  const valid = Number.isInteger(count) && count >= 1 && count <= event.seatsAvailable;

  const step = (delta: number) =>
    setRaw(String(Math.min(event.seatsAvailable, Math.max(1, Math.trunc(count || 0) + delta))));

  async function submit(submitted: FormEvent) {
    submitted.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError(undefined);
    try {
      await api('POST', `/api/events/${event.id}/book`, { tickets: count });
      setBooked(count);
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
    onChanged();
  }

  if (booked) {
    return (
      <Modal title={event.name} onClose={onClose}>
        <Confetti />
        <div className="morph-in grid place-items-center gap-2 py-6 text-center">
          <CircleCheck className="pop size-16 text-mint" aria-hidden="true" />
          <h3 className="text-2xl font-extrabold">Booking confirmed</h3>
          <p className="text-fog">
            {booked} {booked === 1 ? 'ticket' : 'tickets'} · {formatMoney(booked * event.price)}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/bookings" className="btn btn-primary flex-1" onClick={onClose}>
            View my tickets
          </Link>
          <Button variant="ghost" className="flex-1" onClick={onClose}>
            Done
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <Poster src={artFor(event, 700)} className="mb-4 h-36 rounded-2xl" />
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
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              aria-invalid={!valid}
            />
            <Button variant="ghost" aria-label="Increase" onClick={() => step(1)}>
              <Plus className="size-4" aria-hidden="true" />
            </Button>
          </div>
          <div role="group" aria-label="Quick pick" className="mt-2 flex gap-2">
            {[1, 2, 4, 6]
              .filter((n) => n <= event.seatsAvailable)
              .map((n) => (
                <button
                  key={n}
                  type="button"
                  className="chip flex-1"
                  aria-pressed={count === n}
                  onClick={() => setRaw(String(n))}
                >
                  {n}
                </button>
              ))}
          </div>
          <p className={`mt-1.5 text-xs ${valid ? 'text-fog' : 'text-brand-ink'}`}>
            Choose a whole number from 1 to {event.seatsAvailable}.
          </p>
        </div>

        <p className="flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-fog">Total</span>
          <span className="font-mono text-3xl font-semibold">
            {valid ? formatMoney(count * event.price) : '—'}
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
