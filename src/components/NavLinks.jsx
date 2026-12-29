import { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderGit2, Keyboard, Mail, User } from 'lucide-react';
import { navLinks } from '../data/profile.js';
import { keyColor } from '../data/keyColors.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { playKey } from '../utils/sound.js';

const ICONS = { about: User, projects: FolderGit2, skills: Keyboard, contact: Mail };

// Leans a link a few pixels toward the pointer.
function pull(e) {
  if (e.pointerType !== 'mouse') return;
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${(e.clientX - rect.left - rect.width / 2) * 0.18}px`);
  e.currentTarget.style.setProperty('--my', `${(e.clientY - rect.top - rect.height / 2) * 0.3}px`);
}

export default function NavLinks({ activeSection }) {
  const [hovered, setHovered] = useState(null);
  const reducedMotion = useReducedMotion();
  // the coloured key sits under whatever is hovered, otherwise the current section
  const lit = hovered ?? activeSection;

  return (
    <div className="flex items-center gap-2 lg:gap-6" onPointerLeave={() => setHovered(null)}>
      {navLinks.map((link, i) => {
        const Icon = ICONS[link.id];
        const isLit = lit === link.id;
        return (
          <a
            key={link.id}
            href={`#${link.id}`}
            aria-label={link.label}
            aria-current={activeSection === link.id ? 'true' : undefined}
            onPointerEnter={(e) => {
              setHovered(link.id);
              if (e.pointerType === 'mouse') playKey({ soft: true });
            }}
            onPointerMove={reducedMotion ? undefined : pull}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty('--mx', '0px');
              e.currentTarget.style.setProperty('--my', '0px');
            }}
            className={`nav-key relative flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold ${isLit ? 'is-lit' : ''}`}
          >
            {isLit && (
              <motion.span
                layoutId="navKey"
                className="nav-pill absolute inset-0 rounded-xl"
                style={{ '--key': keyColor(i * 2 + 1) }}
                transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
                aria-hidden="true"
              />
            )}
            <Icon className="nav-icon relative h-4 w-4" aria-hidden="true" />
            <span className="relative flex" aria-hidden="true">
              {[...link.label].map((letter, n) => (
                <span key={n} className="nav-letter" style={{ animationDelay: `${n * 35}ms` }}>
                  {letter}
                </span>
              ))}
            </span>
          </a>
        );
      })}
    </div>
  );
}
