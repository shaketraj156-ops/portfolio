import { useState } from 'react';
import { ArrowUpRight, Github } from 'lucide-react';
import { hasShot, shotUrl } from '../utils/shots.js';

// Shown when public/projects/<id>.png is missing. Deliberately abstract.
function AbstractCover({ accent }) {
  const [from, to] = accent === 'cyan' ? ['#22d3ee', '#a78bfa'] : ['#a78bfa', '#22d3ee'];
  return (
    <div
      className="h-full w-full"
      aria-hidden="true"
      style={{
        background: `radial-gradient(circle at 20% 20%, ${from}88, transparent 55%), radial-gradient(circle at 85% 90%, ${to}77, transparent 55%), #0b1126`,
      }}
    />
  );
}

export default function ProjectCard({ project }) {
  const [failed, setFailed] = useState(false);
  const showShot = hasShot(project.id) && !failed;
  const isCyan = project.accent === 'cyan';
  const accentSoft = isCyan ? 'var(--accent-cyan-soft)' : 'var(--accent-violet-soft)';

  return (
    <article
      data-tilt
      className="surface-card project-card flex h-full flex-col overflow-hidden"
      style={{ '--glow': isCyan ? 'rgba(34, 211, 238, 0.55)' : 'rgba(167, 139, 250, 0.55)' }}
    >
      <div className="aspect-[2/1] overflow-hidden border-b border-line">
        {showShot ? (
          <img
            src={shotUrl(project.id)}
            alt={`Screenshot of ${project.title}`}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="project-shot h-full w-full object-cover object-top"
          />
        ) : (
          <AbstractCover accent={project.accent} />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">{project.title}</h3>

        {project.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line px-2.5 py-1 text-[11px] font-medium text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted sm:text-base">
          {project.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <span
              key={item}
              className="mini-key font-mono text-xs font-medium text-ink"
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
            <span className="text-xs font-medium text-muted">Source repository not published</span>
          )}
        </div>
      </div>
    </article>
  );
}
