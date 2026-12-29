import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Layers,
  Terminal,
} from 'lucide-react';
import { profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { skills } from '../data/skills.js';
import { useIsTouchDevice } from '../hooks/useMediaQuery.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

const TABS = [
  { id: 'code', label: 'profile.js', icon: Code2 },
  { id: 'terminal', label: 'terminal', icon: Terminal },
  { id: 'stack', label: 'stack', icon: Layers },
];

const QUICK_COMMANDS = ['whoami', 'projects', 'skills', 'contact', 'theme', 'clear'];

function getCommandOutput(raw, onToggleTheme) {
  const cmd = raw.trim().toLowerCase();

  if (!cmd) return null;

  if (cmd === 'help') {
    return [
      { type: 'accent', text: 'Available commands:' },
      { type: 'text', text: '  whoami     — quick intro' },
      { type: 'text', text: '  education  — degree & college' },
      { type: 'text', text: '  projects   — list built projects' },
      { type: 'text', text: '  skills     — list tech stack' },
      { type: 'text', text: '  contact    — email, GitHub & LinkedIn' },
      { type: 'text', text: '  theme      — toggle dark / light mode' },
      { type: 'text', text: '  clear      — clear terminal output' },
    ];
  }

  if (cmd === 'whoami') {
    return [
      { type: 'accent', text: profile.name },
      { type: 'text', text: profile.roles.join(' · ') },
      {
        type: 'muted',
        text: `${profile.education.degree} @ LNCT, ${profile.education.location} (${profile.education.years})`,
      },
    ];
  }

  if (cmd === 'education') {
    return [
      { type: 'accent', text: profile.education.degree },
      { type: 'text', text: profile.education.college },
      { type: 'muted', text: `${profile.education.location} · ${profile.education.years}` },
    ];
  }

  if (cmd === 'projects') {
    return projects.map((p) => ({
      type: 'text',
      text: `• ${p.title} — ${p.tech.join(', ')}`,
    }));
  }

  if (cmd === 'skills') {
    return [
      {
        type: 'text',
        text: skills.map((s) => s.name).join(' · '),
      },
    ];
  }

  if (cmd === 'contact') {
    return [
      { type: 'text', text: `Email:    ${profile.links.email}` },
      { type: 'text', text: `GitHub:   ${profile.links.githubLabel}` },
      { type: 'text', text: `LinkedIn: ${profile.links.linkedinLabel}` },
    ];
  }

  if (cmd === 'theme') {
    onToggleTheme?.();
    return [{ type: 'accent', text: 'Theme toggled.' }];
  }

  if (cmd === 'sudo' || cmd.startsWith('sudo ')) {
    return [{ type: 'muted', text: 'Nice try — read-only portfolio shell.' }];
  }

  return [
    {
      type: 'muted',
      text: `Command not found: "${raw.trim()}". Type "help" for options.`,
    },
  ];
}

export default function ProfileCardInteractive({ toggleTheme }) {
  const [activeTab, setActiveTab] = useState('code');
  const [hoveredLine, setHoveredLine] = useState(null);
  const [copied, setCopied] = useState(false);

  // Terminal state
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState([
    {
      id: 'init',
      command: 'whoami',
      lines: [
        { type: 'accent', text: profile.name },
        { type: 'muted', text: 'Try typing "help" or click a command below.' },
      ],
    },
  ]);

  // Stack explorer state
  const groups = useMemo(() => {
    const map = new Map();
    skills.forEach((s) => {
      const bucket =
        s.category === 'Backend / DB'
          ? 'Database'
          : s.category === 'Realtime'
            ? 'Backend'
            : s.category === 'Deployment'
              ? 'Tooling'
              : s.category;
      if (!map.has(bucket)) map.set(bucket, []);
      map.get(bucket).push(s);
    });
    return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
  }, []);
  const [activeGroup, setActiveGroup] = useState(groups[0]?.label ?? 'Language');

  // Subtle 3D hover tilt (disabled on touch & reduced motion)
  const cardRef = useRef(null);
  const termEndRef = useRef(null);
  const isTouch = useIsTouchDevice();
  const reducedMotion = useReducedMotion();
  const interactiveTilt = !isTouch && !reducedMotion;
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (e) => {
    if (!interactiveTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (!interactiveTilt) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const handleCopyJson = async () => {
    const snippet = JSON.stringify(
      {
        name: profile.name,
        degree: profile.education.degree,
        college: 'LNCT, Bhopal',
        batch: profile.education.years,
        focus: ['Full-Stack', 'AI & ML', 'Hackathons'],
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const runCommand = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'clear') {
      setHistory([]);
      setInputValue('');
      return;
    }
    const output = getCommandOutput(trimmed, toggleTheme);
    setHistory((prev) => [
      ...prev.slice(-4),
      { id: `${Date.now()}-${prev.length}`, command: trimmed, lines: output ?? [] },
    ]);
    setInputValue('');
    window.requestAnimationFrame(() => {
      termEndRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
  };

  const handleTerminalSubmit = (e) => {
    e.preventDefault();
    runCommand(inputValue);
  };

  const codeLines = [
    {
      num: 1,
      content: (
        <>
          <span className="text-violetAccent">const</span>{' '}
          <span className="text-ink">developer</span> = {'{'}
        </>
      ),
    },
    {
      num: 2,
      content: (
        <>
          {'  '}name: <span className="text-cyanAccent">&apos;{profile.name}&apos;</span>,
        </>
      ),
    },
    {
      num: 3,
      content: (
        <>
          {'  '}degree:{' '}
          <span className="text-cyanAccent">&apos;{profile.education.degree}&apos;</span>,
        </>
      ),
    },
    {
      num: 4,
      content: (
        <>
          {'  '}college: <span className="text-cyanAccent">&apos;LNCT, Bhopal&apos;</span>,
        </>
      ),
    },
    {
      num: 5,
      content: (
        <>
          {'  '}batch:{' '}
          <span className="text-cyanAccent">&apos;{profile.education.years}&apos;</span>,
        </>
      ),
    },
    {
      num: 6,
      content: (
        <>
          {'  '}projects: <span className="text-violetAccent">{projects.length}</span>,
        </>
      ),
    },
    {
      num: 7,
      content: (
        <>
          {'  '}skills: <span className="text-violetAccent">{skills.length}</span>,
        </>
      ),
    },
    {
      num: 8,
      content: (
        <>
          {'  '}focus: [
          <span className="text-cyanAccent">&apos;Full-Stack&apos;</span>,{' '}
          <span className="text-cyanAccent">&apos;AI &amp; ML&apos;</span>,{' '}
          <span className="text-cyanAccent">&apos;Hackathons&apos;</span>],
        </>
      ),
    },
    {
      num: 9,
      content: <>{'};'}</>,
    },
  ];

  const selectedGroup = groups.find((g) => g.label === activeGroup) ?? groups[0];

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="surface-card group relative overflow-hidden rounded-2xl transition-[border-color,box-shadow] duration-200 hover:border-cyanAccent/45"
      style={
        interactiveTilt
          ? {
              transform: tilt.active
                ? `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                : 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
              transition: tilt.active
                ? 'transform 80ms ease-out, border-color 200ms ease, box-shadow 200ms ease'
                : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease, box-shadow 200ms ease',
            }
          : undefined
      }
    >
      {/* Cursor glow */}
      {interactiveTilt && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(34, 211, 238, 0.16), transparent 68%)`,
          }}
        />
      )}

      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full blur-3xl"
        style={{ backgroundColor: 'var(--accent-violet-soft)' }}
        aria-hidden="true"
      />

      {/* Header bar with interactive tabs */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <div className="flex items-center gap-1" role="tablist" aria-label="Profile card view">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                  isActive ? 'text-cyanAccent' : 'text-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="heroCardTab"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 400, damping: 32 }
                    }
                    className="absolute inset-0 -z-10 rounded-lg border border-cyanAccent/30"
                    style={{ backgroundColor: 'var(--accent-cyan-soft)' }}
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'code' && (
            <button
              type="button"
              onClick={handleCopyJson}
              aria-label="Copy profile JSON"
              className="inline-flex items-center gap-1 rounded-md border border-line bg-canvas/60 px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:border-cyanAccent hover:text-cyanAccent"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-cyanAccent" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
          <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-cyanAccent/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-violetAccent/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-muted/40" />
          </div>
        </div>
      </div>

      {/* Tab panels */}
      <div className="relative z-10 min-h-[290px] p-5 sm:min-h-[305px] sm:p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'code' && (
            <motion.div
              key="code"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
            >
              <div
                className="overflow-x-auto font-mono text-xs leading-7 text-muted sm:text-[13px]"
                onMouseLeave={() => setHoveredLine(null)}
              >
                {codeLines.map((line) => {
                  const isActive = hoveredLine === line.num;
                  return (
                    <div
                      key={line.num}
                      onMouseEnter={() => setHoveredLine(line.num)}
                      className={`flex items-start gap-4 rounded-md px-2 transition-colors ${
                        isActive ? 'bg-cyanAccent/10 text-ink' : ''
                      }`}
                    >
                      <span
                        className={`w-4 shrink-0 select-none text-right text-[11px] leading-7 ${
                          isActive ? 'text-cyanAccent' : 'text-muted/50'
                        }`}
                        aria-hidden="true"
                      >
                        {line.num}
                      </span>
                      <pre className="whitespace-pre">{line.content}</pre>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5 text-xs text-muted">
                <span>Try the interactive shell or stack tab</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('terminal')}
                  className="inline-flex items-center gap-1 font-medium text-cyanAccent transition-opacity hover:opacity-80"
                >
                  <span>Open terminal</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'terminal' && (
            <motion.div
              key="terminal"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="flex h-full flex-col justify-between gap-4 font-mono text-xs"
            >
              <div className="max-h-[168px] space-y-3 overflow-y-auto pr-1">
                {history.length === 0 ? (
                  <p className="text-muted">Terminal cleared. Type &quot;help&quot; to begin.</p>
                ) : (
                  history.map((entry) => (
                    <div key={entry.id} className="space-y-1">
                      <p className="text-ink">
                        <span className="text-cyanAccent">shaket@portfolio</span>
                        <span className="text-muted">:~$</span> {entry.command}
                      </p>
                      <div className="space-y-0.5 pl-3">
                        {entry.lines.map((line, i) => (
                          <p
                            key={i}
                            className={
                              line.type === 'accent'
                                ? 'font-semibold text-violetAccent'
                                : line.type === 'muted'
                                  ? 'text-muted'
                                  : 'text-ink/90'
                            }
                          >
                            {line.text}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))
                )}
                <div ref={termEndRef} />
              </div>

              <div className="space-y-2.5 border-t border-line pt-3">
                <form onSubmit={handleTerminalSubmit} className="flex items-center gap-2">
                  <span className="shrink-0 text-cyanAccent">$</span>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder='type "help" and press Enter'
                    aria-label="Terminal command input"
                    spellCheck="false"
                    autoComplete="off"
                    className="w-full min-w-0 bg-transparent text-xs text-ink placeholder:text-muted/60 focus:outline-none"
                  />
                </form>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runCommand(cmd)}
                      className="rounded-md border border-line bg-canvas/60 px-2 py-1 text-[11px] text-muted transition-colors hover:border-cyanAccent hover:text-cyanAccent"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'stack' && (
            <motion.div
              key="stack"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
              className="flex flex-col justify-between gap-5"
            >
              <div>
                <p className="text-xs font-medium text-muted">
                  Select a category to inspect tools:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {groups.map((group) => {
                    const isActive = group.label === selectedGroup.label;
                    return (
                      <button
                        key={group.label}
                        type="button"
                        onClick={() => setActiveGroup(group.label)}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                          isActive
                            ? 'border-violetAccent text-violetAccent'
                            : 'border-line bg-canvas/50 text-muted hover:text-ink'
                        }`}
                        style={
                          isActive
                            ? { backgroundColor: 'var(--accent-violet-soft)' }
                            : undefined
                        }
                      >
                        {group.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {selectedGroup.items.map((item) => {
                    const isCyan = item.accent === 'cyan';
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-line bg-canvas/55 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-ink">
                            {item.name}
                          </span>
                          <span
                            className="font-mono text-[10px] font-semibold"
                            style={{
                              color: isCyan
                                ? 'var(--accent-cyan)'
                                : 'var(--accent-violet)',
                            }}
                          >
                            {item.keyLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3.5 text-xs text-muted">
                <span>
                  {selectedGroup.items.length} of {skills.length} skills shown
                </span>
                <a
                  href="#skills"
                  className="inline-flex items-center gap-1 font-medium text-cyanAccent transition-opacity hover:opacity-80"
                >
                  <span>Full skills keyboard</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
