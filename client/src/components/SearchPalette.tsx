import { Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { artFor, CATEGORY_META } from '../art';
import { formatDateTime, formatMoney } from '../format';
import { useResource } from '../hooks';
import type { EventItem } from '../types';
import { Modal } from './Modal';
import { Poster } from './Poster';

function Results({ onClose }: { onClose(): void }) {
  const { data = [] } = useResource<EventItem[]>('/api/events');
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const needle = term.trim().toLowerCase();
  const found = data
    .filter((e) =>
      `${e.name} ${e.venue} ${CATEGORY_META[e.category].label}`.toLowerCase().includes(needle),
    )
    .slice(0, 8);

  function openFirst(submitted: FormEvent) {
    submitted.preventDefault();
    if (!found[0]) return;
    onClose();
    navigate(`/events/${found[0].id}`, { state: { event: found[0] } });
  }

  return (
    <form onSubmit={openFirst} role="search" aria-label="Search all events">
      <input
        autoFocus
        type="search"
        aria-label="Search events, venues or cities"
        className="field"
        placeholder="Try “comedy”, “Mumbai” or “sports”"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <ul className="mt-4 grid gap-1">
        {found.map((event) => (
          <li key={event.id} className="morph-in">
            <Link
              to={`/events/${event.id}`}
              state={{ event }}
              onClick={onClose}
              className="flex items-center gap-3 rounded-2xl p-2 hover:bg-white/10"
            >
              <Poster src={artFor(event, 160)} className="size-14 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{event.name}</span>
                <span className="block truncate text-xs text-fog">
                  {formatDateTime(event.startsAt)} · {event.venue}
                </span>
              </span>
              <span className="font-mono text-sm">{formatMoney(event.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {needle && found.length === 0 && <p className="py-6 text-center text-fog">Nothing matches “{term}”.</p>}
    </form>
  );
}

/** Search from anywhere: the header button, or Ctrl/⌘ + K. */
export function SearchPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Search events (Ctrl K)"
        onClick={() => setOpen(true)}
        className="chip flex items-center gap-2 !px-3 xl:min-w-56"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="hidden text-fog xl:inline">Search events</span>
        <kbd className="ml-auto hidden font-mono text-[10px] text-fog xl:inline">Ctrl K</kbd>
      </button>
      {open && (
        <Modal title="Search" size="medium" onClose={() => setOpen(false)}>
          <Results onClose={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}
