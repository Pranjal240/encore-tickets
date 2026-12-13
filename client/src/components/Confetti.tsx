const COLOURS = ['#d91e26', '#ffb84d', '#3ddc97', '#6aa8ff', '#ffffff'];

/** A one-off burst; positions come from the index, so it needs no random state. */
export function Confetti() {
  return (
    <span aria-hidden="true" className="confetti">
      {Array.from({ length: 48 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLOURS[i % COLOURS.length],
            animationDelay: `${(i % 12) * 45}ms`,
            animationDuration: `${1.4 + (i % 5) * 0.22}s`,
          }}
        />
      ))}
    </span>
  );
}
