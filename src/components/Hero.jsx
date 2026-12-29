import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, FileText, Github } from 'lucide-react';
import { profile } from '../data/profile.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import ProfileCardInteractive from './ProfileCardInteractive.jsx';

const easeOutExpo = [0.22, 1, 0.36, 1];

function useTypingCycle(words, reducedMotion) {
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(() => (reducedMotion ? words[0].length : 0));
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setWordIndex(0);
      setCharIndex(words[0].length);
      return undefined;
    }

    const current = words[wordIndex];
    let delay = isDeleting ? 42 : 78;

    if (!isDeleting && charIndex === current.length) {
      delay = 1600;
    } else if (isDeleting && charIndex === 0) {
      delay = 320;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charIndex < current.length) {
        setCharIndex((c) => c + 1);
      } else if (!isDeleting && charIndex === current.length) {
        setIsDeleting(true);
      } else if (isDeleting && charIndex > 0) {
        setCharIndex((c) => c - 1);
      } else {
        setIsDeleting(false);
        setWordIndex((i) => (i + 1) % words.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [words, wordIndex, charIndex, isDeleting, reducedMotion]);

  return reducedMotion ? words[0] : words[wordIndex].slice(0, charIndex);
}

export default function Hero({ toggleTheme }) {
  const reducedMotion = useReducedMotion();
  const typedText = useTypingCycle(profile.roles, reducedMotion);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center pt-24 pb-20 md:pt-28 md:pb-24"
    >
      <div className="section-container grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOutExpo }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-4 py-1.5 text-xs font-medium text-muted backdrop-blur-sm sm:text-sm"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--accent-cyan)' }}
              aria-hidden="true"
            />
            <span>Open to internship opportunities</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: easeOutExpo }}
            className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            {profile.name}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: easeOutExpo }}
            className="mt-5 flex min-h-[2.4rem] items-center font-display text-2xl font-semibold sm:text-3xl"
            aria-label={profile.roles.join(', ')}
          >
            <span className="accent-gradient-text">{typedText}</span>
            <span className="typing-cursor" aria-hidden="true" />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: easeOutExpo }}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            {profile.education.degree} student at{' '}
            <span className="text-ink">{profile.education.college}</span>,{' '}
            {profile.education.location} ({profile.education.years}). Building full-stack
            web apps and hackathon prototypes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.4, ease: easeOutExpo }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-[#050816] transition-transform hover:-translate-y-0.5 focus-visible:outline-offset-4"
              style={{
                background: 'linear-gradient(120deg, #22d3ee, #a78bfa)',
              }}
            >
              <span>Projects</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={profile.links.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-cyanAccent hover:text-cyanAccent"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Resume</span>
            </a>

            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-violetAccent hover:text-violetAccent"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 26, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.78, delay: 0.25, ease: easeOutExpo }}
          className="lg:col-span-5"
        >
          <ProfileCardInteractive toggleTheme={toggleTheme} />
        </motion.div>
      </div>
    </section>
  );
}
