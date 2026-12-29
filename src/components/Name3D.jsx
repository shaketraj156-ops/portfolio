const COLORS = ['#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e'];

// Chunky 3D lettering. Letters drop in, and each one pops up when hovered.
export default function Name3D({ name }) {
  let n = -1;
  return (
    <h1
      aria-label={name}
      className="name-3d flex flex-wrap gap-x-[0.28em] pb-4 font-display text-[clamp(2.6rem,11.5vw,5.25rem)] font-extrabold uppercase leading-[1.08] tracking-[0.01em]"
    >
      {name.split(' ').map((word) => (
        <span key={word} className="flex" aria-hidden="true">
          {[...word].map((letter, i) => {
            n += 1;
            return (
              <span key={i} className="name-drop" style={{ animationDelay: `${n * 70}ms` }}>
                <span className="name-letter" style={{ '--c': COLORS[n % COLORS.length] }}>
                  {letter}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
