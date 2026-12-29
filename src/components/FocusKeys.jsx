import { Blocks, BrainCircuit, Keyboard, Trophy } from 'lucide-react';
import { skills } from '../data/skills.js';
import { keyColor } from '../data/keyColors.js';
import ProjectPeek from './ProjectPeek.jsx';

const FOCUS = [
  { label: 'Full-Stack', Icon: Blocks },
  { label: 'AI & ML', Icon: BrainCircuit },
  { label: 'Hackathons', Icon: Trophy },
];
// The quick facts about me, as big pressable keycaps.
export default function FocusKeys() {
  return (
    <div data-tilt className="tilt-3d grid grid-cols-6 gap-4">
      <ProjectPeek className="col-span-3" style={{ '--key': keyColor(0) }} />
      <a href="#skills" className="keycap col-span-3 p-5" style={{ '--key': keyColor(2) }}>
        <Keyboard className="h-6 w-6" aria-hidden="true" />
        <span className="mt-3 block font-display text-5xl font-bold">{skills.length}</span>
        <span className="block text-sm font-semibold">Skills</span>
      </a>
      {FOCUS.map(({ label, Icon }, i) => (
        <button
          key={label}
          type="button"
          className="keycap col-span-2 flex flex-col items-center gap-2 px-2 py-5 text-center"
          style={{ '--key': keyColor(i * 2 + 1) }}
        >
          <Icon className="h-7 w-7" aria-hidden="true" />
          <span className="text-xs font-bold sm:text-sm">{label}</span>
        </button>
      ))}
    </div>
  );
}
