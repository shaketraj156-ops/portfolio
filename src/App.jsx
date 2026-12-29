import { useEffect, useMemo } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import About from './components/About.jsx';
import KeyMarquee from './components/KeyMarquee.jsx';
import { playKey } from './utils/sound.js';
import { useTilt } from './hooks/useTilt.js';
import { usePauseOffscreen } from './hooks/usePauseOffscreen.js';
import Projects from './components/Projects.jsx';
import Skills from './components/Skills.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import IntroOverlay from './components/IntroOverlay.jsx';
import { navLinks } from './data/profile.js';
import { useTheme } from './hooks/useTheme.js';
import { useActiveSection } from './hooks/useActiveSection.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';


export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  useTilt(!reducedMotion);
  const sectionIds = useMemo(() => navLinks.map((l) => l.id), []);
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    const onPress = (event) => {
      if (event.target.closest('.btn, .keycap, .nav-key')) playKey();
    };
    document.addEventListener('click', onPress);
    return () => document.removeEventListener('click', onPress);
  }, []);

  usePauseOffscreen();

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

        <div className="aurora" aria-hidden="true" />


        <Navbar
          isDark={isDark}
          toggleTheme={toggleTheme}
          activeSection={activeSection}
        />

        <main id="main-content" className="relative z-10">
          <Hero isDark={isDark} />
          <KeyMarquee />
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
