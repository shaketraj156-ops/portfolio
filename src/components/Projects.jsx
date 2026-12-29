import { projects } from '../data/projects.js';
import ProjectCard from './ProjectCard.jsx';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import ProjectCarousel from './ProjectCarousel.jsx';
import FloatingCubes from './FloatingCubes.jsx';

export default function Projects() {
  return (
    <section id="projects" className="section">
      <FloatingCubes offset={2} />
      <div className="section-container relative">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <SectionHeading eyebrow="02 / Projects" title="Selected builds" accent="violet">
            Full-stack apps and hackathon prototypes. Projects using simulated datasets are
            labeled clearly.
          </SectionHeading>
          <ProjectCarousel />
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-6">
          {projects.map((project, i) => (
            // revealed one by one: tipping the whole grid at once hid it until far down the page
            <Reveal
              key={project.id}
              delay={(i % 3) * 0.1}
              className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
