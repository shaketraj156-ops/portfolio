export default function SkillsGrid({ skills, activeSkillId, onSelect }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
      role="list"
      aria-label="Technical skills"
    >
      {skills.map((skill) => {
        const isActive = activeSkillId === skill.id;
        const isCyan = skill.accent === 'cyan';
        const activeBg = isCyan ? 'var(--accent-cyan-soft)' : 'var(--accent-violet-soft)';
        const activeBorder = isCyan ? 'var(--accent-cyan)' : 'var(--accent-violet)';

        return (
          <button
            key={skill.id}
            type="button"
            role="listitem"
            onClick={() => onSelect(skill)}
            onMouseEnter={() => onSelect(skill)}
            onFocus={() => onSelect(skill)}
            aria-pressed={isActive}
            className="surface-card flex flex-col items-start rounded-xl p-4 text-left transition-colors"
            style={
              isActive
                ? {
                    backgroundColor: activeBg,
                    borderColor: activeBorder,
                  }
                : undefined
            }
          >
            <span className="font-mono text-xs font-semibold text-muted">
              {skill.keyLabel}
            </span>
            <span className="mt-1.5 font-display text-base font-semibold text-ink">
              {skill.name}
            </span>
            <span className="mt-0.5 text-[11px] text-muted">{skill.category}</span>
          </button>
        );
      })}
    </div>
  );
}
