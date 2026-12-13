import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, PointerEvent } from 'react';

type Variant = 'primary' | 'ghost' | 'danger';

function trackPointer(event: PointerEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`);
}

export function Button({
  variant = 'primary',
  loading,
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      onPointerEnter={trackPointer}
      onPointerLeave={trackPointer}
      {...props}
      className={`btn btn-${variant} ${className}`}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
