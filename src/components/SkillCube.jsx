import { useState } from 'react';
import { keyColor } from '../data/keyColors.js';
import { skillIcons } from '../data/skillIcons.js';
import { playKey } from '../utils/sound.js';

const FACES = ['react', 'python', 'javascript', 'cpp', 'nodejs', 'git'];
const TURNS = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];

// A tumbling cube of skill logos, drawn with CSS 3D. Click to spin it.
export default function SkillCube() {
  const [spins, setSpins] = useState(0);

  return (
    <button
      type="button"
      aria-label="Spin the skills cube"
      onClick={() => {
        setSpins((s) => s + 1);
        playKey();
      }}
      className="cube-stage relative mx-auto block h-64 w-64 sm:h-80 sm:w-80"
    >
      <span className="cube-ring" aria-hidden="true" />
      <span className="cube-ring cube-ring-2" aria-hidden="true" />
      <span className="cube-kick" style={{ transform: `rotateY(${spins * 360}deg)` }}>
        <span className="cube">
          {FACES.map((id, i) => (
            <span
              key={id}
              className="cube-face"
              style={{ '--key': keyColor(i), transform: `${TURNS[i]} translateZ(var(--half))` }}
            >
              <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" aria-hidden="true">
                <path d={skillIcons[id].path} fill="#fff" />
              </svg>
            </span>
          ))}
        </span>
      </span>
      <span className="cube-shadow" aria-hidden="true" />
    </button>
  );
}
