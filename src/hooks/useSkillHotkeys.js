import { useEffect, useRef, useState } from 'react';
import { skillIcons } from '../data/skillIcons.js';
import { playKey } from '../utils/sound.js';

const MIN_PRESS_MS = 160;
const byHotkey = new Map(Object.entries(skillIcons).map(([id, icon]) => [icon.hotkey, id]));

const isTyping = (target) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

// Tracks which skill keys are held down. `tap` presses one briefly.
export function useSkillHotkeys({ enabled, onPress }) {
  const [pressed, setPressed] = useState(() => new Set());
  const timers = useRef(new Map());
  const downAt = useRef(new Map());
  const api = useRef(null);
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;

  if (!api.current) {
    const press = (id) => {
      playKey();
      window.clearTimeout(timers.current.get(id));
      downAt.current.set(id, performance.now());
      setPressed((prev) => new Set(prev).add(id));
    };
    const release = (id) => {
      if (!downAt.current.has(id)) return;
      const wait = Math.max(0, MIN_PRESS_MS - (performance.now() - downAt.current.get(id)));
      downAt.current.delete(id);
      timers.current.set(
        id,
        window.setTimeout(() => {
          setPressed((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }, wait)
      );
    };
    api.current = {
      press,
      release,
      tap: (id) => {
        press(id);
        release(id);
      },
    };
  }

  useEffect(() => {
    const { press, release } = api.current;
    const releaseAll = () => [...downAt.current.keys()].forEach(release);

    const onKeyDown = (e) => {
      if (!enabled || e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      const id = byHotkey.get(e.key.toLowerCase());
      if (!id) return;
      press(id);
      onPressRef.current(id);
    };
    const onKeyUp = (e) => {
      const id = byHotkey.get(e.key.toLowerCase());
      if (id) release(id);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseAll);
    return () => {
      releaseAll();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', releaseAll);
    };
  }, [enabled]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  return { pressed, tap: api.current.tap };
}
