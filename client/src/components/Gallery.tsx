import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { photoUrl } from '../art';
import { Modal } from './Modal';
import { Poster } from './Poster';

/** Thumbnails that open into a viewer with arrows. */
export function Gallery({ photos, title }: { photos: string[]; title: string }) {
  const [open, setOpen] = useState<number>();
  const step = (by: number) => setOpen((i) => (i! + by + photos.length) % photos.length);

  return (
    <section className="reveal mt-12">
      <h2 className="mb-1 text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mb-4 text-sm text-fog">Photos are illustrative.</p>
      <div className="gallery">
        {photos.map((photo, i) => (
          <button
            key={photo}
            type="button"
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
            onClick={() => setOpen(i)}
            className="group overflow-hidden rounded-3xl border border-line"
          >
            <Poster
              lazy
              src={photoUrl(photo, 800)}
              className="size-full transition-transform duration-700 group-hover:scale-110"
            />
          </button>
        ))}
      </div>

      {open !== undefined && (
        <Modal title={`Photo ${open + 1} of ${photos.length}`} size="wide" onClose={() => setOpen(undefined)}>
          <div
            className="relative"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') step(1);
              if (e.key === 'ArrowLeft') step(-1);
            }}
          >
            <img
              key={photos[open]}
              src={photoUrl(photos[open]!, 1600)}
              alt=""
              className="morph-in max-h-[70dvh] w-full rounded-2xl object-contain"
            />
            {([-1, 1] as const).map((by) => (
              <button
                key={by}
                type="button"
                aria-label={by < 0 ? 'Previous photo' : 'Next photo'}
                onClick={() => step(by)}
                className={`absolute top-1/2 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/70 ${by < 0 ? 'left-2' : 'right-2'}`}
              >
                {by < 0 ? <ChevronLeft aria-hidden="true" /> : <ChevronRight aria-hidden="true" />}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </section>
  );
}
