import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

export default function ParticleBackground({ isDark }) {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = null;
    let isRunning = false;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
    let particles = [];

    const createParticles = () => {
      const area = width * height;
      const count = Math.min(Math.max(Math.round(area / 16000), 42), 115);
      particles = Array.from({ length: count }, (_, idx) => {
        const layer = Math.random();
        const isCyan = idx % 3 === 0;
        const isViolet = idx % 3 === 1;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.7 + layer * 1.65,
          vx: (Math.random() - 0.5) * (0.14 + layer * 0.22),
          vy: (Math.random() - 0.5) * (0.14 + layer * 0.22),
          depth: 0.35 + layer * 0.9,
          alpha: 0.22 + layer * 0.55,
          tint: isCyan ? 'cyan' : isViolet ? 'violet' : 'neutral',
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.008 + Math.random() * 0.015,
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const getColor = (tint, alpha) => {
      if (isDark) {
        if (tint === 'cyan') return `rgba(34, 211, 238, ${alpha})`;
        if (tint === 'violet') return `rgba(167, 139, 250, ${alpha})`;
        return `rgba(226, 232, 240, ${alpha * 0.85})`;
      }
      if (tint === 'cyan') return `rgba(14, 116, 144, ${alpha * 0.55})`;
      if (tint === 'violet') return `rgba(109, 40, 217, ${alpha * 0.5})`;
      return `rgba(51, 65, 85, ${alpha * 0.35})`;
    };

    const drawBackdropGlow = () => {
      if (!isDark) {
        const g1 = ctx.createRadialGradient(
          width * 0.16,
          height * 0.12,
          0,
          width * 0.16,
          height * 0.12,
          Math.max(width, height) * 0.45
        );
        g1.addColorStop(0, 'rgba(14, 116, 144, 0.08)');
        g1.addColorStop(1, 'rgba(14, 116, 144, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, width, height);

        const g2 = ctx.createRadialGradient(
          width * 0.86,
          height * 0.72,
          0,
          width * 0.86,
          height * 0.72,
          Math.max(width, height) * 0.42
        );
        g2.addColorStop(0, 'rgba(109, 40, 217, 0.07)');
        g2.addColorStop(1, 'rgba(109, 40, 217, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, width, height);
        return;
      }

      const g1 = ctx.createRadialGradient(
        width * 0.15,
        height * 0.14,
        0,
        width * 0.15,
        height * 0.14,
        Math.max(width, height) * 0.48
      );
      g1.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
      g1.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.85,
        height * 0.68,
        0,
        width * 0.85,
        height * 0.68,
        Math.max(width, height) * 0.46
      );
      g2.addColorStop(0, 'rgba(167, 139, 250, 0.09)');
      g2.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
    };

    const renderFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);
      drawBackdropGlow();

      if (animate) {
        pointer.x += (pointer.targetX - pointer.x) * 0.045;
        pointer.y += (pointer.targetY - pointer.y) * 0.045;
      }

      const offsetX = pointer.x * 26;
      const offsetY = pointer.y * 26;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          if (p.y < -12) p.y = height + 12;
          if (p.y > height + 12) p.y = -12;
        }

        const px = p.x + offsetX * p.depth;
        const py = p.y + offsetY * p.depth;
        const twinkle = animate ? 0.78 + Math.sin(p.twinklePhase) * 0.22 : 1;

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = getColor(p.tint, p.alpha * twinkle);
        ctx.fill();

        // Subtle constellation lines near active pointer
        if (pointer.active && animate) {
          const cursorX = (pointer.targetX * 0.5 + 0.5) * width;
          const cursorY = (pointer.targetY * 0.5 + 0.5) * height;
          const dx = px - cursorX;
          const dy = py - cursorY;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const lineAlpha = (1 - dist / 155) * (isDark ? 0.24 : 0.14);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(cursorX, cursorY);
            ctx.strokeStyle = isDark
              ? `rgba(34, 211, 238, ${lineAlpha})`
              : `rgba(14, 116, 144, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      // Faint links between very close neighboring stars
      const linkDist = 92;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const ax = a.x + offsetX * a.depth;
        const ay = a.y + offsetY * a.depth;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const bx = b.x + offsetX * b.depth;
          const by = b.y + offsetY * b.depth;
          const d = Math.hypot(ax - bx, ay - by);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * (isDark ? 0.1 : 0.06);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.strokeStyle = isDark
              ? `rgba(148, 163, 184, ${alpha})`
              : `rgba(71, 85, 105, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    };

    const tick = () => {
      if (!isRunning) return;
      renderFrame(true);
      animId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (reducedMotion || isRunning || document.hidden) return;
      isRunning = true;
      animId = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      isRunning = false;
      if (animId !== null) {
        window.cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const onPointerMove = (e) => {
      pointer.active = true;
      pointer.targetX = (e.clientX / width) * 2 - 1;
      pointer.targetY = (e.clientY / height) * 2 - 1;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (!reducedMotion) {
        start();
      } else {
        renderFrame(false);
      }
    };

    resize();
    if (reducedMotion) {
      renderFrame(false);
    } else {
      start();
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isDark, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
