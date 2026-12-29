import { lazy, Suspense, useEffect, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import Projects from './components/Projects.jsx';
import Skills from './components/Skills.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import IntroOverlay from './components/IntroOverlay.jsx';
import { navLinks } from './data/profile.js';
import { useTheme } from './hooks/useTheme.js';
import { useActiveSection } from './hooks/useActiveSection.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';

const ParticleBackground = lazy(() => import('./components/ParticleBackground.jsx'));

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const sectionIds = useMemo(() => navLinks.map((l) => l.id), []);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    if (reducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });

    let rafId = null;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const handleAnchorClick = (event) => {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#top') {
        event.preventDefault();
        lenis.scrollTo(0);
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        lenis.scrollTo(target, { offset: -64 });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-canvas text-ink">
        <IntroOverlay />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>

        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <ParticleBackground isDark={isDark} />
          </Suspense>
        </ErrorBoundary>

        <Navbar
          isDark={isDark}
          toggleTheme={toggleTheme}
          activeSection={activeSection}
        />

        <main id="main-content" className="relative z-10">
          <Hero toggleTheme={toggleTheme} />
          <About />
          <Projects />
          <Skills isDark={isDark} />
          <Contact />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
