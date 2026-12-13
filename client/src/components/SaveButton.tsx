import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSaved } from '../store';

export function SaveButton({ id, name, className = '' }: { id: number; name: string; className?: string }) {
  const saved = useSaved();
  const on = saved.has(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Save ${name}`}
      onClick={() => {
        saved.toggle(id);
        toast.success(on ? 'Removed from saved' : 'Saved for later');
      }}
      className={`grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/65 transition-transform hover:scale-110 ${className}`}
    >
      <Heart className={`size-5 ${on ? 'pop fill-brand text-brand' : ''}`} aria-hidden="true" />
    </button>
  );
}
