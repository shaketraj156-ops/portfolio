import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, FileText, Github } from 'lucide-react';
import { profile } from '../data/profile.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import HeroVisual from './HeroVisual.jsx';
import Name3D from './Name3D.jsx';

const easeOutExpo = [0.22, 1, 0.36, 1];
const ROLE_COLORS = ['#22d3ee', '#a78bfa', '#fbbf24'];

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

  return reducedMotion
    ? { text: words[0], index: 0 }
    : { text: words[wordIndex].slice(0, charIndex), index: wordIndex };
}

export default function Hero({ isDark }) {
  const reducedMotion = useReducedMotion();
  const { text: typedText, index: roleIndex } = useTypingCycle(profile.roles, reducedMotion);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center pt-24 pb-20 md:pt-28 md:pb-24"
    >
      <div className="section-container grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Name3D name={profile.name} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: easeOutExpo }}
            className="mt-4 flex min-h-[4rem] items-center"
            aria-label={profile.roles.join(', ')}
          >
            <span className="role-key" style={{ '--key': ROLE_COLORS[roleIndex] }}>
              {typedText}
              <span className="typing-cursor" aria-hidden="true" />
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: easeOutExpo }}
            className="lead mt-6 max-w-xl"
          >
            <mark className="hl hl-violet">{profile.education.degree}</mark> student at{' '}
            <mark className="hl hl-cyan">{profile.education.college}</mark>,{' '}
            {profile.education.location} ({profile.education.years}). Building{' '}
            <mark className="hl hl-pink">full-stack web apps</mark> and{' '}
            <mark className="hl hl-amber">hackathon prototypes</mark>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.4, ease: easeOutExpo }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <a href="#projects" className="btn btn-primary">
              <span>Projects</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {__HAS_RESUME__ && (
              <a
                href={profile.links.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Resume</span>
              </a>
            )}

            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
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
          <HeroVisual isDark={isDark} />
        </motion.div>
      </div>
    </section>
  );
}
