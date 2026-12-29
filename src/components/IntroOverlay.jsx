import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/profile.js';
import { keyColor } from '../data/keyColors.js';
import Logo from './Logo.jsx';

const SESSION_KEY = 'sr-intro-v3';
const LEAVE_AT_MS = 2700;
const DONE_AT_MS = 3300;

const BLOCKS = [
  { left: '14%', top: '22%', size: 26 },
  { left: '80%', top: '18%', size: 34 },
  { left: '22%', top: '70%', size: 20 },
  { left: '74%', top: '68%', size: 28 },
  { left: '50%', top: '10%', size: 18 },
  { left: '90%', top: '46%', size: 16 },
  { left: '7%', top: '48%', size: 22 },
];

function shouldPlay() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

// Welcome page: the logo spins in, the name is signed, then the site opens.
export default function IntroOverlay() {
  const [phase, setPhase] = useState(() => (shouldPlay() ? 'playing' : 'done'));
  const isShown = phase !== 'done';

  useEffect(() => {
    if (!isShown) return undefined;
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // storage unavailable
    }
    const leave = window.setTimeout(() => setPhase('leaving'), LEAVE_AT_MS);
    const done = window.setTimeout(() => setPhase('done'), DONE_AT_MS);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, [isShown]);

  if (!isShown) return null;
  const leaving = phase === 'leaving';

  return (
    <motion.div
      className={`intro fixed inset-0 z-[100] flex flex-col items-center justify-center gap-10 overflow-hidden px-5 sm:gap-16 ${leaving ? 'pointer-events-none' : ''}`}
      role="dialog"
      aria-label="Welcome intro animation"
      animate={leaving ? { y: '-100%' } : { y: '0%' }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
    >
      {BLOCKS.map((block, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="intro-block absolute"
          style={{ left: block.left, top: block.top, width: block.size, height: block.size, background: keyColor(i) }}
          initial={{ opacity: 0, scale: 0, rotate: 0 }}
          animate={{ opacity: 0.85, scale: 1, rotate: 225 }}
          transition={{ delay: 0.15 + i * 0.1, duration: 1.8, ease: 'easeOut' }}
        />
      ))}

      <motion.div
        aria-hidden="true"
        initial={{ rotateY: -180, scale: 0.3, y: -60 }}
        animate={{ rotateY: 0, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 13 }}
      >
        <Logo className="intro-logo h-32 w-32 sm:h-40 sm:w-40" />
      </motion.div>

      {/* revealed from left to right, as if being signed */}
      <motion.p
        className="intro-signature flex items-center gap-3 whitespace-nowrap sm:gap-5"
        initial={{ clipPath: 'inset(-30% 100% -30% 0)' }}
        animate={{ clipPath: 'inset(-30% -5% -30% 0)' }}
        transition={{ delay: 1.1, duration: 1.2, ease: 'easeInOut' }}
      >
        <span className="intro-bracket">&lt;</span>
        <span className="intro-name">{profile.name}</span>
        <span className="intro-bracket">/&gt;</span>
      </motion.p>

    </motion.div>
  );
}
