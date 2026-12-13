import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

function Labelled({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-fog">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <Labelled id={id} label={label}>
      <input id={id} className="field" {...props} />
    </Labelled>
  );
}

export function SelectField({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <Labelled id={id} label={label}>
      <select id={id} className="field capitalize" {...props}>
        {children}
      </select>
    </Labelled>
  );
}
