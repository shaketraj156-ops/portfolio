import { projects } from '../data/projects.js';
import ProjectCard from './ProjectCard.jsx';
import Reveal from './Reveal.jsx';

export default function Projects() {
  return (
    <section id="projects" className="relative py-24 md:py-32">
      <div className="section-container">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violetAccent">
              02 / Projects
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
              Selected builds
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-5 lg:text-right" delay={0.1}>
            <p className="text-base leading-relaxed text-muted">
              Full-stack apps and hackathon prototypes. Projects using simulated datasets
              are labeled clearly.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal
              key={project.id}
              delay={index * 0.08}
              y={26}
              className="h-full"
            >
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
