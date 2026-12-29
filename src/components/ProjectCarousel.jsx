import { projects } from '../data/projects.js';
import { hasShot, shotUrl } from '../utils/shots.js';

const slides = projects.filter((p) => hasShot(p.id));

// Project screenshots on a slowly turning 3D ring. Hover to pause, click to open.
export default function ProjectCarousel() {
  if (slides.length < 3) return null;
  return (
    <div className="carousel relative mx-auto w-full max-w-[520px]">
      <div className="carousel-ring">
        {slides.map((project, i) => (
          <a
            key={project.id}
            href={project.liveUrl ?? project.codeUrl ?? '#projects'}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title}`}
            className="carousel-item"
            style={{ transform: `rotateY(${(360 / slides.length) * i}deg) translateZ(var(--radius))` }}
          >
            <img src={shotUrl(project.id)} alt="" loading="lazy" />
            <span>{project.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
