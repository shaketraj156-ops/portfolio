import { keyColor } from '../data/keyColors.js';
import { skills } from '../data/skills.js';
import { skillIcons } from '../data/skillIcons.js';

// A moving strip of keycaps.
export default function KeyMarquee() {
  return (
    <div className="key-marquee overflow-hidden py-6" aria-hidden="true">
      <div className="key-track flex w-max">
        {[...skills, ...skills].map((skill, i) => (
          <div key={`${skill.id}-${i}`} className="pr-4">
            <div
              className="keycap flex items-center gap-2.5 whitespace-nowrap px-5 py-3.5 text-sm font-bold"
              style={{ '--key': keyColor(i % skills.length) }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5">
                <path d={skillIcons[skill.id].path} fill="currentColor" />
              </svg>
              {skill.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
