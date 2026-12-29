import { profile } from '../data/profile.js';
import EducationTimeline from './EducationTimeline.jsx';
import FocusKeys from './FocusKeys.jsx';
import Reveal from './Reveal.jsx';
import SectionHeading from './SectionHeading.jsx';
import SkillCube from './SkillCube.jsx';
import FloatingCubes from './FloatingCubes.jsx';

export default function About() {
  const { degree, college, location } = profile.education;

  return (
    <section id="about" className="section section-band">
      <FloatingCubes />
      <div className="section-container relative">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow="01 / About" title="Learning by building practical systems">
              I&apos;m <mark className="hl hl-pink">{profile.name}</mark>, an undergraduate student
              pursuing <mark className="hl hl-violet">{degree}</mark> at{' '}
              <mark className="hl hl-cyan">{college}</mark> in {location}.
            </SectionHeading>
            <p className="lead mt-4 max-w-2xl">
              Through coursework, team projects, and{' '}
              <mark className="hl hl-amber">hackathons</mark>, I focus on{' '}
              <mark className="hl hl-cyan">full-stack web development</mark> — from React interfaces
              to FastAPI, Node.js, and database-backed backends — while actively looking for{' '}
              <mark className="hl hl-violet">software engineering internship</mark> roles.
            </p>
          </div>
          <div className="lg:col-span-5">
            <SkillCube />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <EducationTimeline />
          <Reveal>
            <FocusKeys />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
