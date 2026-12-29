import { keyColor } from '../data/keyColors.js';

const SPOTS = [
  { top: '8%', right: '6%', size: 44, delay: 0 },
  { bottom: '8%', right: '12%', size: 34, delay: -9 },
];

// Decorative 3D cubes drifting behind a section.
export default function FloatingCubes({ offset = 0 }) {
  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block" aria-hidden="true">
      {SPOTS.map(({ size, delay, ...position }, i) => (
        <span key={i} className="float-cube" style={{ ...position, '--size': `${size}px`, '--key': keyColor(i + offset), animationDelay: `${delay}s` }}>
          <span style={{ animationDelay: `${delay}s` }}>
            {[0, 1, 2, 3, 4, 5].map((face) => (
              <i key={face} />
            ))}
          </span>
        </span>
      ))}
    </div>
  );
}
