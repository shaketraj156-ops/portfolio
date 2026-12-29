import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { skills } from '../data/skills.js';
import { skillIcons } from '../data/skillIcons.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { useSkillHotkeys } from '../hooks/useSkillHotkeys.js';
import { isWebGLAvailable } from '../utils/webgl.js';
import ErrorBoundary from './ErrorBoundary.jsx';
import SectionHeading from './SectionHeading.jsx';
import Gyroscope from './Gyroscope.jsx';
import SkillIcon from './SkillIcon.jsx';
import SkillsGrid from './SkillsGrid.jsx';

const SkillsKeyboard3D = lazy(() => import('./SkillsKeyboard3D.jsx'));

const STAGE = 'h-[320px] w-full sm:h-[420px] lg:h-[480px]';

export default function Skills({ isDark }) {
  const [selected, setSelected] = useState(skills[0]);
  const [webglOk] = useState(isWebGLAvailable);
  const [failed, setFailed] = useState(false);
  const [nearby, setNearby] = useState(false);
  const [inView, setInView] = useState(false);
  const [onStage, setOnStage] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const stageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const { pressed, tap } = useSkillHotkeys({
    enabled: inView,
    onPress: (id) => setSelected(skills.find((s) => s.id === id)),
  });

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNearby(true);
      setInView(true);
      setHasEntered(true);
      return undefined;
    }
    // Download the 3D code shortly before it is needed
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearby(true);
          preload.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    // Pause rendering off screen; start the drop-in once a good part is visible
    const visibility = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        setOnStage(entry.intersectionRatio >= 0.35);
        if (entry.intersectionRatio >= 0.35) setHasEntered(true);
      },
      { threshold: [0, 0.35] }
    );
    preload.observe(el);
    visibility.observe(el);
    return () => {
      preload.disconnect();
      visibility.disconnect();
    };
  }, []);

  const use3D = webglOk && !failed;
  const hotkey = skillIcons[selected.id]?.hotkey.toUpperCase();
  const accent = selected.accent === 'cyan' ? 'var(--accent-cyan)' : 'var(--accent-violet)';

  const grid = (
    <SkillsGrid
      skills={skills}
      activeSkillId={selected.id}
      pressed={pressed}
      onSelect={setSelected}
      isDark={isDark}
    />
  );

  return (
    <section id="skills" className="section section-band">
      <div className="section-container">
        <div className="flex items-center justify-between gap-8">
          <SectionHeading eyebrow="03 / Skills" title="Tools &amp; technologies">
            {use3D
              ? 'Hover or tap a keycap to inspect a skill. On a physical keyboard, try J, P or R.'
              : 'Hover or tap a skill to inspect it.'}
          </SectionHeading>
          <div className="mr-10 hidden lg:block">
            <Gyroscope paused={onStage} />
          </div>
        </div>

        <div ref={stageRef} className="surface-card mt-10 overflow-hidden">
          {use3D ? (
            <ErrorBoundary fallback={grid}>
              <div className={STAGE}>
                {nearby && (
                  <Suspense fallback={null}>
                    <SkillsKeyboard3D
                      skills={skills}
                      activeSkillId={selected.id}
                      pressed={pressed}
                      onSelect={setSelected}
                      onTap={tap}
                      isDark={isDark}
                      reducedMotion={reducedMotion}
                      hasEntered={hasEntered}
                      isPaused={!inView || tabHidden}
                      onContextLost={() => setFailed(true)}
                    />
                  </Suspense>
                )}
              </div>
            </ErrorBoundary>
          ) : (
            grid
          )}

          <div
            className="flex min-h-[112px] items-center gap-4 border-t border-line px-5 py-4 sm:min-h-[96px] sm:px-6"
            aria-live="polite"
          >
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border"
              style={{ borderColor: accent }}
            >
              <SkillIcon id={selected.id} isDark={isDark} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-bold text-ink">
                {selected.name}
                <span className="ml-2 font-mono text-xs font-medium text-muted">
                  {selected.category}
                </span>
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{selected.note}</p>
            </div>
            {use3D && (
              <kbd className="hidden rounded-lg border border-line px-3 py-1.5 font-mono text-sm text-muted sm:block">
                {hotkey}
              </kbd>
            )}
          </div>

          {use3D && (
            <div
              className="flex flex-wrap gap-1.5 border-t border-line px-5 py-3 sm:px-6"
              role="group"
              aria-label="Skill quick select"
            >
              {skills.map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => {
                    setSelected(skill);
                    tap(skill.id);
                  }}
                  onFocus={() => setSelected(skill)}
                  aria-pressed={selected.id === skill.id}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                    selected.id === skill.id
                      ? 'border-cyanAccent text-cyanAccent'
                      : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {skill.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
