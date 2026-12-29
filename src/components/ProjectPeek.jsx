import { useEffect, useState } from 'react';
import { projects } from '../data/projects.js';
import { hasShot, shotUrl } from '../utils/shots.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

const slides = projects.filter((p) => hasShot(p.id));

// A keycap that flips through project screenshots.
export default function ProjectPeek({ className = '', style }) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = slides[index] ?? projects[0];

  useEffect(() => {
    if (reducedMotion || paused || slides.length < 2) return undefined;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 2400);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  return (
    <a
      href="#projects"
      className={`keycap flex flex-col p-2.5 ${className}`}
      style={style}
      aria-label="See my projects"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="relative block min-h-[6rem] flex-1 overflow-hidden rounded-xl bg-white/60">
        {slides.map((project, i) => (
          <img
            key={project.id}
            src={shotUrl(project.id)}
            alt=""
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover object-left-top transition duration-500 ${
              i === index ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
            }`}
          />
        ))}
      </span>
      <span className="mt-2 flex items-center justify-between gap-2 px-1">
        <span className="truncate text-sm font-bold">{current.title}</span>
        <span className="flex shrink-0 gap-1" aria-hidden="true">
          {slides.map((project, i) => (
            <span
              key={project.id}
              className={`h-1.5 rounded-full bg-current transition-all ${i === index ? 'w-4' : 'w-1.5 opacity-40'}`}
            />
          ))}
        </span>
      </span>
    </a>
  );
}
