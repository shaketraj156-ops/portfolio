import SkillIcon from './SkillIcon.jsx';

export default function SkillsGrid({ skills, activeSkillId, pressed, onSelect, isDark }) {
  return (
    <ul className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-5" aria-label="Technical skills">
      {skills.map((skill) => {
        const isActive = activeSkillId === skill.id;
        const accent = skill.accent === 'cyan' ? 'var(--accent-cyan)' : 'var(--accent-violet)';
        const soft = skill.accent === 'cyan' ? 'var(--accent-cyan-soft)' : 'var(--accent-violet-soft)';

        return (
          <li key={skill.id}>
            <button
              type="button"
              onClick={() => onSelect(skill)}
              onMouseEnter={() => onSelect(skill)}
              onFocus={() => onSelect(skill)}
              aria-pressed={isActive}
              className={`flex h-full w-full items-center gap-3 rounded-xl border border-line bg-canvas/50 p-3 text-left transition ${
                pressed.has(skill.id) ? 'translate-y-0.5 scale-95' : ''
              }`}
              style={isActive ? { backgroundColor: soft, borderColor: accent } : undefined}
            >
              <SkillIcon id={skill.id} isDark={isDark} className="h-6 w-6 shrink-0" />
              <span className="min-w-0 break-words font-display text-sm font-semibold text-ink">
                {skill.name}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
