import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { isMuted, playKey, setMuted } from '../utils/sound.js';
import { navLinks } from '../data/profile.js';
import { keyColor } from '../data/keyColors.js';
import Logo from './Logo.jsx';
import NavLinks from './NavLinks.jsx';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

export default function Navbar({ isDark, toggleTheme, activeSection = '' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const [muted, setMutedState] = useState(isMuted);

  const toggleSound = () => {
    setMuted(!muted);
    setMutedState(!muted);
    playKey();
  };

  const soundButton = (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-cyanAccent"
    >
      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  );
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const handleLinkClick = () => setMenuOpen(false);

  return (
    <header
      className={`site-nav fixed z-50 border transition-all duration-300 ${
        scrolled
          ? 'inset-x-2 top-2 rounded-2xl border-line shadow-lg md:inset-x-6'
          : 'inset-x-0 top-0 border-transparent border-b-line'
      }`}
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="section-container flex h-16 items-center justify-between md:h-20">
        <a
          href="#top"
          aria-label="Shaket Raj home"
          className="nav-logo block"
        >
          <Logo />
        </a>

        <nav className="hidden items-center md:flex" aria-label="Primary">
          <NavLinks activeSection={activeSection} />

          <span className="mx-3 h-7 w-px bg-line lg:mx-6" aria-hidden="true" />
          {soundButton}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="ml-3 flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-cyanAccent hover:text-cyanAccent"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {soundButton}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-cyanAccent"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-cyanAccent"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll progress bar */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-[-1px] h-[3px] origin-left rounded-full"
        style={{
          scaleX: reducedMotion ? scrollYProgress : scaleX,
          background: 'linear-gradient(90deg, #22d3ee, #a78bfa, #f472b6, #fbbf24)',
        }}
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile primary"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t border-line bg-surface md:hidden"
          >
            <div className="section-container flex flex-col gap-1 py-4">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={handleLinkClick}
                    aria-current={isActive ? 'true' : undefined}
                    className={`rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                      isActive ? 'text-cyanAccent' : 'text-ink hover:bg-elevated'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: 'var(--accent-cyan-soft)' }
                        : undefined
                    }
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
