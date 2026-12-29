// Original artwork: a developer at a desk, with floating code windows.
export default function DeveloperIllustration({ className = '' }) {
  const cyan = 'var(--accent-cyan)';
  const violet = 'var(--accent-violet)';
  const panel = 'var(--bg-elevated)';
  const line = 'var(--border-strong)';

  return (
    <svg
      viewBox="0 0 520 460"
      className={className}
      role="img"
      aria-label="Illustration of a developer working on a laptop"
    >
      <defs>
        <linearGradient id="devBrand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
        <radialGradient id="devHalo">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#22d3ee" stopOpacity="0.12" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="260" cy="225" r="220" fill="url(#devHalo)" />
      <ellipse cx="260" cy="430" rx="210" ry="14" fill="#000" opacity="0.18" />

      {/* Code window */}
      <g className="dev-float">
        <rect x="26" y="62" width="156" height="104" rx="14" fill={panel} stroke={line} />
        <circle cx="44" cy="80" r="4" fill={cyan} />
        <circle cx="58" cy="80" r="4" fill={violet} />
        <circle cx="72" cy="80" r="4" fill="var(--text-muted)" />
        <rect className="dev-code" x="42" y="98" width="84" height="7" rx="3.5" fill={violet} />
        <rect className="dev-code" x="58" y="115" width="104" height="7" rx="3.5" fill={cyan} style={{ animationDelay: '-1s' }} />
        <rect className="dev-code" x="58" y="132" width="70" height="7" rx="3.5" fill="var(--text-muted)" style={{ animationDelay: '-2s' }} />
        <rect className="dev-code" x="42" y="149" width="44" height="7" rx="3.5" fill={violet} style={{ animationDelay: '-3s' }} />
      </g>

      {/* Branch graph window */}
      <g className="dev-float-slow">
        <rect x="362" y="44" width="132" height="112" rx="14" fill={panel} stroke={line} />
        <path d="M392 70v60M392 116c0-22 42-12 42-38" fill="none" stroke="url(#devBrand)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="392" cy="70" r="9" fill={cyan} />
        <circle cx="392" cy="130" r="9" fill={cyan} />
        <circle cx="434" cy="76" r="9" fill={violet} />
        <rect x="448" y="112" width="30" height="6" rx="3" fill="var(--text-muted)" />
        <rect x="414" y="128" width="64" height="6" rx="3" fill="var(--text-muted)" opacity="0.6" />
      </g>

      {/* Chair */}
      <rect x="196" y="196" width="128" height="170" rx="42" fill={violet} opacity="0.55" />

      {/* Body */}
      <path d="M182 344c4-78 30-112 78-112s74 34 78 112z" fill="url(#devBrand)" />
      <path d="M236 236c4 18 44 18 48 0l-10-10h-28z" fill="#0b1126" opacity="0.35" />

      {/* Head */}
      <rect x="246" y="196" width="28" height="36" rx="12" fill="#d99a77" />
      <circle cx="260" cy="164" r="48" fill="#e9b08c" />
      <path d="M210 166c-8-42 20-70 52-70 36 0 58 24 50 68-6-20-12-28-20-34-18 14-52 18-72 12-6 6-8 14-10 24z" fill="#1c1f3a" />
      <g className="dev-eyes">
        <circle cx="243" cy="168" r="4.5" fill="#1c1f3a" />
        <circle cx="279" cy="168" r="4.5" fill="#1c1f3a" />
      </g>
      <g fill="none" stroke="#1c1f3a" strokeWidth="2.5">
        <circle cx="243" cy="168" r="13" />
        <circle cx="279" cy="168" r="13" />
        <path d="M256 168h10" />
      </g>
      <path d="M248 190q13 10 26 0" fill="none" stroke="#8a4b39" strokeWidth="3.5" strokeLinecap="round" />

      {/* Headphones */}
      <path d="M208 170c-6-92 110-92 104 0" fill="none" stroke={cyan} strokeWidth="9" strokeLinecap="round" />
      <rect x="199" y="154" width="18" height="38" rx="9" fill={violet} />
      <rect x="303" y="154" width="18" height="38" rx="9" fill={violet} />

      {/* Desk */}
      <rect x="52" y="344" width="416" height="18" rx="9" fill={panel} stroke={line} />
      <path d="M86 362v64M434 362v64" stroke={line} strokeWidth="10" strokeLinecap="round" />

      {/* Arms and hands */}
      <path d="M196 284c-22 22-22 40 8 48M324 284c22 22 22 40-8 48" fill="none" stroke="url(#devBrand)" strokeWidth="24" strokeLinecap="round" />
      <circle className="dev-hand" cx="208" cy="332" r="11" fill="#e9b08c" />
      <circle className="dev-hand dev-hand-right" cx="312" cy="332" r="11" fill="#e9b08c" />

      {/* Laptop, seen from behind */}
      <path d="M204 344l8-74q1-8 9-8h78q8 0 9 8l8 74z" fill="#1b2347" stroke={line} strokeWidth="2" />
      <path d="M247 292l-12 11 12 11M273 292l12 11-12 11" fill="none" stroke="url(#devBrand)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Mug */}
      <g>
        <path className="dev-steam" d="M108 300q-8-9 0-18t0-18" fill="none" stroke="var(--text-muted)" strokeWidth="3" strokeLinecap="round" />
        <rect x="90" y="312" width="34" height="32" rx="7" fill={cyan} />
        <path d="M124 320h5a8 8 0 010 16h-5" fill="none" stroke={cyan} strokeWidth="5" />
      </g>

      {/* Plant */}
      <g>
        <path d="M416 318c-28-6-36-30-34-44 22 2 36 18 34 44zM418 316c22-10 28-34 24-48-20 8-30 24-24 48zM417 318c-10-28 0-48 8-58 10 18 10 38-8 58z" fill="#2fbf9b" />
        <path d="M398 314h40l-6 30h-28z" fill={violet} />
      </g>
    </svg>
  );
}
