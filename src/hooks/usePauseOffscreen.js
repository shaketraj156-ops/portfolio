import { useEffect } from 'react';

// CSS animations keep costing frames even when scrolled away, so stop them there.
export function usePauseOffscreen() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => e.target.classList.toggle('is-offscreen', !e.isIntersecting)),
      { rootMargin: '80px 0px' }
    );
    document.querySelectorAll('main section, .key-marquee').forEach((el) => observer.observe(el));

    // Decorations also hold still while the page is moving, which keeps scrolling smooth
    const root = document.documentElement;
    let timer = 0;
    const onScroll = () => {
      root.classList.add('is-scrolling');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.remove('is-scrolling'), 160);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
      root.classList.remove('is-scrolling');
    };
  }, []);
}
