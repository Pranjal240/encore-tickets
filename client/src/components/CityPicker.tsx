import { ChevronDown, Globe, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useResource } from '../hooks';
import type { EventItem } from '../types';
import { CityCards } from './CityCards';
import { Modal } from './Modal';

function Cities({ selected, onPick }: { selected: string; onPick(city: string): void }) {
  const { data = [] } = useResource<EventItem[]>('/api/events');
  return (
    <>
      <button type="button" className="chip mb-4 inline-flex items-center gap-2" onClick={() => onPick('')}>
        <Globe className="size-4" aria-hidden="true" /> All cities
      </button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <CityCards events={data} selected={selected} onSelect={onPick} />
      </div>
    </>
  );
}

/** The header's location button, as on the big ticketing sites. */
export function CityPicker({ city, onPick }: { city: string; onPick(city: string): void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`City: ${city || 'All cities'}. Change`}
        onClick={() => setOpen(true)}
        className="chip flex min-w-0 items-center gap-1.5 !px-3"
      >
        <MapPin className="size-4 shrink-0 text-brand-ink" aria-hidden="true" />
        <span className="max-w-24 truncate">{city || 'All cities'}</span>
        <ChevronDown className="size-3.5 shrink-0 max-[24rem]:hidden" aria-hidden="true" />
      </button>
      {open && (
        <Modal title="Choose your city" size="wide" onClose={() => setOpen(false)}>
          <Cities
            selected={city}
            onPick={(next) => {
              onPick(next);
              setOpen(false);
            }}
          />
        </Modal>
      )}
    </>
  );
}
