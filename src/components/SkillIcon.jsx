import { brandColor, skillIcons } from '../data/skillIcons.js';

export default function SkillIcon({ id, isDark, className = 'h-6 w-6' }) {
  const icon = skillIcons[id];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={icon.path} fill={brandColor(icon.hex, isDark) ?? 'var(--text-primary)'} />
    </svg>
  );
}
