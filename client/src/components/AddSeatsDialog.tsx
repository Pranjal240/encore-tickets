import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useSession } from '../session';
import type { EventItem } from '../types';
import { Button } from './Button';
import { Field } from './Field';
import { FormError } from './FormError';
import { Modal } from './Modal';

export function AddSeatsDialog({
  event,
  onClose,
  onSaved,
}: {
  event: EventItem;
  onClose(): void;
  onSaved(): void;
}) {
  const { api } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(submitted: FormEvent<HTMLFormElement>) {
    submitted.preventDefault();
    const seats = Number(new FormData(submitted.currentTarget).get('seats'));
    setBusy(true);
    setError(undefined);
    try {
      await api('POST', `/api/events/${event.id}/add-seats`, { seats });
      toast.success(`Added ${seats} seats`);
      onSaved();
      onClose();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <p className="mb-4 text-sm text-fog">{event.seatsAvailable} seats available now.</p>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Seats to add" name="seats" type="number" min={1} step={1} required />
        <FormError message={error} />
        <Button type="submit" loading={busy}>
          Add
        </Button>
      </form>
    </Modal>
  );
}
