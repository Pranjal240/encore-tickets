import { Eye, EyeOff } from 'lucide-react';
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';

/** The label is always visible, never only a placeholder. */
function Labelled({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-white/80">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Field({ label, type, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const password = type === 'password';

  return (
    <Labelled id={id} label={label}>
      <div className="relative">
        <input id={id} type={password && shown ? 'text' : type} className={`field ${password ? 'pr-12' : ''}`} {...props} />
        {password && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-fog transition-colors hover:text-white"
          >
            {shown ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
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
