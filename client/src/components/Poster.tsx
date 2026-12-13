/** Artwork over a gradient, which is what stays if the photo cannot load. */
export function Poster({ src, className = '', lazy }: { src: string; className?: string; lazy?: boolean }) {
  return (
    <div className={`overflow-hidden bg-linear-to-br from-[#3a0d12] via-[#16161a] to-[#0b1a2b] ${className}`}>
      <img
        key={src}
        src={src}
        alt=""
        loading={lazy ? 'lazy' : undefined}
        onError={(e) => (e.currentTarget.style.display = 'none')}
        className="size-full object-cover"
      />
    </div>
  );
}
