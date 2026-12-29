import { useEffect } from 'react';

// Every element marked data-tilt leans toward the mouse in 3D.
export function useTilt(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    let current = null;
    const reset = () => {
      current?.style.removeProperty('--rx');
      current?.style.removeProperty('--ry');
      current = null;
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const card = e.target.closest?.('[data-tilt]') ?? null;
      if (card !== current) reset();
      if (!card) return;
      current = card;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', reset);
    return () => {
      reset();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', reset);
    };
  }, [enabled]);
}
