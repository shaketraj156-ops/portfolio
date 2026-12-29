import { useRef, useState } from 'react';
import { ArrowUpRight, Github, Layers } from 'lucide-react';
import { useIsTouchDevice } from '../hooks/useMediaQuery.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

export default function ProjectCard({ project }) {
  const cardRef = useRef(null);
  const isTouch = useIsTouchDevice();
  const reducedMotion = useReducedMotion();
  const interactiveTilt = !isTouch && !reducedMotion;

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false, gx: 50, gy: 50 });

  const isCyan = project.accent === 'cyan';
  const accentColor = isCyan ? 'var(--accent-cyan)' : 'var(--accent-violet)';
  const accentSoft = isCyan ? 'var(--accent-cyan-soft)' : 'var(--accent-violet-soft)';
  const glowColor = isCyan ? 'rgba(34, 211, 238, 0.2)' : 'rgba(167, 139, 250, 0.22)';

  const handlePointerMove = (e) => {
    if (!interactiveTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;
    const rx = (0.5 - py) * 10;
    const ry = (px - 0.5) * 10;
    setTilt({ rx, ry, active: true, gx: px * 100, gy: py * 100 });
  };

  const handlePointerLeave = () => {
    if (!interactiveTilt) return;
    setTilt({ rx: 0, ry: 0, active: false, gx: 50, gy: 50 });
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`surface-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-[border-color,box-shadow,transform] duration-200 sm:p-7 ${
        isCyan ? 'hover:border-cyanAccent/60' : 'hover:border-violetAccent/60'
      }`}
      style={
        interactiveTilt
          ? {
              transform: tilt.active
                ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(6px)`
                : 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
              transformStyle: 'preserve-3d',
              transition: tilt.active
                ? 'transform 70ms ease-out, border-color 200ms ease, box-shadow 200ms ease'
                : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 200ms ease',
              boxShadow: tilt.active
                ? `0 24px 55px -20px ${isCyan ? 'rgba(34,211,238,0.25)' : 'rgba(167,139,250,0.28)'}`
                : undefined,
            }
          : undefined
      }
    >
      {/* Pointer-following radial glow */}
      {interactiveTilt && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 68%)`,
          }}
        />
      )}

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80"
        style={{
          background: isCyan
            ? 'linear-gradient(90deg, var(--accent-cyan), transparent)'
            : 'linear-gradient(90deg, var(--accent-violet), transparent)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line"
            style={{ backgroundColor: accentSoft, color: accentColor }}
            aria-hidden="true"
          >
            <Layers className="h-5 w-5" />
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-canvas/60 px-2.5 py-1 text-[11px] font-medium text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold text-ink sm:text-2xl">
          {project.title}
        </h3>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted sm:text-base">
          {project.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <span
              key={item}
              className="rounded-md px-2.5 py-1 font-mono text-xs font-medium text-ink"
              style={{ backgroundColor: accentSoft }}
            >
              {item}
            </span>
          ))}
        </div>

        <div className="mt-6 flex min-h-[2.25rem] flex-wrap items-center gap-3 border-t border-line pt-4">
          {project.codeUrl && (
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-cyanAccent"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>Code</span>
            </a>
          )}

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-cyanAccent transition-opacity hover:opacity-80"
            >
              <span>Live</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          {!project.codeUrl && !project.liveUrl && (
            <span className="text-xs font-medium text-muted">
              Source repository not published
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
