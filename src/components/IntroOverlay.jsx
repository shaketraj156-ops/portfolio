import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const SESSION_KEY = 'sr-intro-seen';
const TITLE = 'SHAKET RAJ';
const SUBTITLE = 'Full-Stack Developer';
const LETTERS = Array.from(TITLE);

// Exact timeline (~2.5s total)
const SPLIT_DELAY_MS = 1850;
const COMPLETE_DELAY_MS = 2580;

const easeOutExpo = [0.22, 1, 0.36, 1];
const splitEase = [0.76, 0, 0.24, 1];

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return window.sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage errors (e.g. private mode)
  }
}

function getLetterColor(index, total) {
  const ratio = total <= 1 ? 0 : index / (total - 1);
  // Smooth blend from cyan (#22d3ee) to violet (#a78bfa)
  const r = Math.round(34 + (167 - 34) * ratio);
  const g = Math.round(211 + (139 - 211) * ratio);
  const b = Math.round(238 + (250 - 238) * ratio);
  return {
    hex: `rgb(${r}, ${g}, ${b})`,
    glow: `rgba(${r}, ${g}, ${b}, 0.55)`,
  };
}

export default function IntroOverlay() {
  const [phase, setPhase] = useState(() => (shouldPlayIntro() ? 'playing' : 'done'));
  const timersRef = useRef([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleSkip = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    markSeen();
    setPhase('done');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    markSeen();

    const splitTimer = window.setTimeout(() => {
      setPhase('splitting');
    }, SPLIT_DELAY_MS);

    const doneTimer = window.setTimeout(() => {
      finishedRef.current = true;
      setPhase('done');
    }, COMPLETE_DELAY_MS);

    timersRef.current = [splitTimer, doneTimer];

    return () => clearTimers();
  }, [phase]);

  if (phase === 'done') return null;

  const isSplitting = phase === 'splitting';

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
      role="dialog"
      aria-label="Welcome intro animation"
      aria-modal="false"
    >
      {/* Top half */}
      <motion.div
        aria-hidden="true"
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.72, ease: splitEase }}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#050816]"
        style={{
          boxShadow: isSplitting
            ? '0 2px 24px rgba(34, 211, 238, 0.35)'
            : 'none',
        }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-[1px]"
          style={{
            background: isSplitting
              ? 'linear-gradient(90deg, transparent, #22d3ee, #a78bfa, transparent)'
              : 'transparent',
          }}
        />
      </motion.div>

      {/* Bottom half */}
      <motion.div
        aria-hidden="true"
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.72, ease: splitEase }}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#050816]"
        style={{
          boxShadow: isSplitting
            ? '0 -2px 24px rgba(167, 139, 250, 0.35)'
            : 'none',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[1px]"
          style={{
            background: isSplitting
              ? 'linear-gradient(90deg, transparent, #a78bfa, #22d3ee, transparent)'
              : 'transparent',
          }}
        />
      </motion.div>

      {/* Subtle ambient glow behind text */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 0.85 }}
        transition={{ duration: isSplitting ? 0.25 : 0.65 }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-56 w-[min(90vw,640px)] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34,211,238,0.16), rgba(167,139,250,0.12) 55%, transparent 78%)',
          }}
        />
      </motion.div>

      {/* Centered typography & progress line */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{
          opacity: isSplitting ? 0 : 1,
          scale: isSplitting ? 0.96 : 1,
        }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center"
      >
        <div
          className="flex flex-wrap items-center justify-center font-display text-4xl font-bold tracking-[0.14em] sm:text-6xl md:text-7xl"
          aria-label={TITLE}
        >
          {LETTERS.map((char, index) => {
            if (char === ' ') {
              return (
                <span
                  key={`space-${index}`}
                  className="inline-block w-3 sm:w-5"
                  aria-hidden="true"
                />
              );
            }

            const { hex, glow } = getLetterColor(index, LETTERS.length);

            return (
              <motion.span
                key={`${char}-${index}`}
                aria-hidden="true"
                initial={{
                  opacity: 0,
                  y: 26,
                  filter: 'blur(8px)',
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                }}
                transition={{
                  duration: 0.52,
                  delay: 0.08 + index * 0.055,
                  ease: easeOutExpo,
                }}
                className="inline-block will-change-transform"
                style={{
                  color: hex,
                  textShadow: `0 0 22px ${glow}`,
                }}
              >
                {char}
              </motion.span>
            );
          })}
        </div>

        {/* Thin progress line */}
        <div className="mt-6 h-[2px] w-[min(78vw,340px)] overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 0.95,
              delay: 0.52,
              ease: easeOutExpo,
            }}
            className="h-full w-full origin-left rounded-full"
            style={{
              background: 'linear-gradient(90deg, #22d3ee, #a78bfa)',
              boxShadow: '0 0 12px rgba(34, 211, 238, 0.55)',
            }}
          />
        </div>

        {/* Subtitle fades in after line starts filling */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: 1.22,
            ease: easeOutExpo,
          }}
          className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.28em] text-[#e2e8f0]/80 sm:text-sm"
        >
          {SUBTITLE}
        </motion.p>
      </motion.div>

      {/* Skip button */}
      {!isSplitting && (
        <motion.button
          type="button"
          onClick={handleSkip}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.25 }}
          aria-label="Skip intro animation"
          className="absolute right-5 top-5 z-10 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-xs font-medium text-[#e2e8f0]/85 backdrop-blur-sm transition-colors hover:border-[#22d3ee]/60 hover:text-[#22d3ee] focus-visible:outline-2 focus-visible:outline-[#22d3ee] sm:right-8 sm:top-7"
        >
          Skip →
        </motion.button>
      )}
    </div>
  );
}
