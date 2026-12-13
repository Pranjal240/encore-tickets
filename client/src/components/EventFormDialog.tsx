import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { toLocalInput } from '../format';
import { useSession } from '../session';
import { CATEGORIES, type EventItem } from '../types';
import { Button } from './Button';
import { Field, SelectField } from './Field';
import { FormError } from './FormError';
import { Modal } from './Modal';

/** Creates an event, or edits `event` when given one. */
export function EventFormDialog({
  event,
  template,
  onClose,
  onSaved,
}: {
  event?: EventItem;
  /** Starts a new event from another one's details; the code stays blank since it must be unique. */
  template?: EventItem;
  onClose(): void;
  onSaved(): void;
}) {
  const { api } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const from = event ?? template;

  async function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const form = Object.fromEntries(new FormData(submitted.currentTarget)) as Record<string, string>;
    const body = {
      ...form,
      startsAt: new Date(form.startsAt!).toISOString(),
      price: Number(form.price),
      // Absent when editing: seats move with bookings, so they change only through "Add seats".
      ...(form.seatsAvailable !== undefined && { seatsAvailable: Number(form.seatsAvailable) }),
    };
    setBusy(true);
    setError(undefined);
    try {
      await api(event ? 'PUT' : 'POST', event ? `/api/events/${event.id}` : '/api/events', body);
      toast.success(event ? 'Event updated' : 'Event created');
      onSaved();
      onClose();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Event code" name="code" defaultValue={event?.code} required maxLength={32} />
        <SelectField label="Category" name="category" defaultValue={from?.category ?? CATEGORIES[0]}>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </SelectField>
        <div className="col-span-2">
          <Field label="Name" name="name" defaultValue={from?.name} required maxLength={120} />
        </div>
        <div className="col-span-2">
          <Field label="Venue" name="venue" defaultValue={from?.venue} required maxLength={160} />
        </div>
        <div className="col-span-2">
          <Field
            label="Date and time"
            name="startsAt"
            type="datetime-local"
            defaultValue={from && toLocalInput(from.startsAt)}
            required
          />
        </div>
        <Field
          label="Ticket price (₹)"
          name="price"
          type="number"
          min={0}
          step="0.01"
          defaultValue={from?.price}
          required
        />
        {!event && (
          <Field
            label="Seats available"
            name="seatsAvailable"
            type="number"
            min={0}
            step={1}
            defaultValue={template?.seatsAvailable}
            required
          />
        )}
        <div className="col-span-2 grid gap-3">
          <FormError message={error} />
          <Button type="submit" loading={busy}>
            {event ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
