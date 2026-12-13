import { useState } from 'react';
import { Button } from './Button';
import { FormError } from './FormError';
import { Modal } from './Modal';

/** Asks before an action that cannot be undone, and reports why if it fails. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  dismissLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  dismissLabel: string;
  onConfirm(): Promise<void>;
  onClose(): void;
}) {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
      onClose();
    } catch (reason) {
      setError((reason as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-5 text-fog">{message}</p>
      <FormError message={error} />
      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          {dismissLabel}
        </Button>
        <Button loading={busy} onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
