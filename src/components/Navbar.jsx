import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { navLinks, profile } from '../data/profile.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

export default function Navbar({ isDark, toggleTheme, activeSection = '' }) {
  const [menuOpen, setMenuOpen] = useState(false);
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
      className="fixed inset-x-0 top-0 z-50 border-b border-line backdrop-blur-md transition-colors"
      style={{ backgroundColor: 'var(--nav-bg)' }}
    >
      <div className="section-container flex h-16 items-center justify-between md:h-[72px]">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight transition-opacity hover:opacity-85"
          aria-label="Shaket Raj home"
        >
          <span className="accent-gradient-text">{profile.logo}</span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-cyanAccent' : 'text-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 360, damping: 32 }
                    }
                    className="absolute inset-0 -z-10 rounded-lg"
                    style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
                    aria-hidden="true"
                  />
                )}
                {link.label}
              </a>
            );
          })}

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
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left"
        style={{
          scaleX: reducedMotion ? scrollYProgress : scaleX,
          background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-violet))',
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
