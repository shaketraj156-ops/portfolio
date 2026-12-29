import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { skills } from '../data/skills.js';
import { useIsMobile } from '../hooks/useMediaQuery.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { isWebGLAvailable } from '../utils/webgl.js';
import SkillsGrid from './SkillsGrid.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import Reveal from './Reveal.jsx';

const SkillsKeyboard3D = lazy(() => import('./SkillsKeyboard3D.jsx'));

export default function Skills({ isDark }) {
  const [selectedSkill, setSelectedSkill] = useState(skills[0]);
  const [webglOk, setWebglOk] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [shouldMount3D, setShouldMount3D] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const sectionRef = useRef(null);
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsInView(true);
      setShouldMount3D(true);
      return undefined;
    }

    // Load 3D bundle just before entering viewport so initial text paints first
    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount3D(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );

    // Pause WebGL render loop whenever section is off screen
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '80px 0px', threshold: 0.01 }
    );

    preloadObserver.observe(el);
    visibilityObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const canShow3D = !isMobile && webglOk && !contextLost && shouldMount3D;
  const isPaused = !isInView || isTabHidden;
  const isCyan = selectedSkill.accent === 'cyan';

  const fallbackGrid = (
    <SkillsGrid
      skills={skills}
      activeSkillId={selectedSkill.id}
      onSelect={setSelectedSkill}
    />
  );

  return (
    <section ref={sectionRef} id="skills" className="relative py-24 md:py-32">
      <div className="section-container">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="order-2 lg:order-1 lg:col-span-7" delay={0.1} y={28}>
            {canShow3D ? (
              <ErrorBoundary fallback={fallbackGrid}>
                <Suspense fallback={fallbackGrid}>
                  <SkillsKeyboard3D
                    skills={skills}
                    activeSkillId={selectedSkill.id}
                    onSelect={setSelectedSkill}
                    isDark={isDark}
                    reducedMotion={reducedMotion}
                    isPaused={isPaused}
                    onContextLost={() => setContextLost(true)}
                  />
                </Suspense>
              </ErrorBoundary>
            ) : (
              fallbackGrid
            )}
          </Reveal>

          <Reveal className="order-1 lg:order-2 lg:col-span-5" y={24}>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyanAccent">
              03 / Skills
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl lg:text-5xl">
              Tools &amp; technologies
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted">
              {!isMobile && webglOk && !contextLost
                ? 'Hover or click any 3D keycap — or use the quick chips — to inspect each skill.'
                : 'Hover or tap any skill to see where I use it across full-stack apps, coursework, and team builds.'}
            </p>

            <div
              className="surface-card mt-8 rounded-2xl p-6 transition-colors duration-200"
              aria-live="polite"
              style={{
                borderColor: isCyan ? 'var(--accent-cyan)' : 'var(--accent-violet)',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className="rounded-md px-2.5 py-1 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: isCyan
                      ? 'var(--accent-cyan-soft)'
                      : 'var(--accent-violet-soft)',
                    color: isCyan ? 'var(--accent-cyan)' : 'var(--accent-violet)',
                  }}
                >
                  {selectedSkill.category}
                </span>
                <span className="font-mono text-xs text-muted">
                  {selectedSkill.keyLabel}
                </span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-ink">
                {selectedSkill.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                {selectedSkill.note}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
