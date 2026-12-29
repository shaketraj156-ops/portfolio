import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import { profile } from '../data/profile.js';
import Reveal from './Reveal.jsx';

export default function About() {
  const { degree, college, location, years } = profile.education;

  return (
    <section id="about" className="relative py-24 md:py-32">
      <div className="section-container">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6" y={24}>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyanAccent">
              01 / About
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
              Learning by building practical systems
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
              I&apos;m <span className="font-medium text-ink">{profile.name}</span>, an
              undergraduate student pursuing{' '}
              <span className="font-medium text-ink">{degree}</span> at{' '}
              <span className="font-medium text-ink">{college}</span> in {location}.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              Through coursework, team projects, and hackathons, I focus on full-stack web
              development — from React interfaces to FastAPI, Node.js, and database-backed
              backends — while actively looking for software engineering internship roles.
            </p>
          </Reveal>

          <Reveal className="lg:col-span-6" y={28} delay={0.12}>
            <div className="surface-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
              <div
                className="accent-grid-bg pointer-events-none absolute inset-0 opacity-35"
                aria-hidden="true"
              />
              <div className="relative space-y-6">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-line"
                    style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
                  >
                    <GraduationCap className="h-6 w-6 text-cyanAccent" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Degree
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-ink">
                      {degree}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{college}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-canvas/50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      <MapPin className="h-4 w-4 text-violetAccent" aria-hidden="true" />
                      <span>Location</span>
                    </div>
                    <p className="mt-2 font-display text-lg font-semibold text-ink">
                      {location}
                    </p>
                  </div>

                  <div className="rounded-xl border border-line bg-canvas/50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      <Calendar className="h-4 w-4 text-cyanAccent" aria-hidden="true" />
                      <span>Timeline</span>
                    </div>
                    <p className="mt-2 font-display text-lg font-semibold text-ink">
                      {years}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
