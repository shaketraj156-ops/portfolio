import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const ratios = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = '';
        let bestRatio = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId) {
          setActiveId(bestId);
        } else if (window.scrollY < 240) {
          setActiveId('');
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const onScrollTop = () => {
      if (window.scrollY < 180) {
        setActiveId('');
      }
    };
    window.addEventListener('scroll', onScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollTop);
    };
  }, [sectionIds]);

  return activeId;
}
