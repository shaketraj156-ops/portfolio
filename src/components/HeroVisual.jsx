import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { isWebGLAvailable } from '../utils/webgl.js';
import DeveloperIllustration from './DeveloperIllustration.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

const HeroScene3D = lazy(() => import('./HeroScene3D.jsx'));

// 3D scene when possible; the flat illustration for reduced motion or no WebGL.
export default function HeroVisual({ isDark }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const [webglOk] = useState(isWebGLAvailable);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const fallback = <DeveloperIllustration className="h-full w-full" />;

  return (
    <div ref={ref} className="mx-auto aspect-square w-full max-w-[560px]">
      {reducedMotion || !webglOk || failed ? (
        fallback
      ) : (
        <ErrorBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <HeroScene3D isDark={isDark} isPaused={!inView} onContextLost={() => setFailed(true)} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
