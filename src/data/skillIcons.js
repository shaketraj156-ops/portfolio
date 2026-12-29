import {
  siCplusplus,
  siFlask,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siMongodb,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siSupabase,
  siVercel,
  siWebrtc,
} from 'simple-icons';

// Logo path (24x24 viewBox) and physical keyboard shortcut for each skill id.
const make = (icon, hotkey) => ({ path: icon.path, hex: icon.hex, hotkey });

export const skillIcons = {
  cpp: make(siCplusplus, 'c'),
  python: make(siPython, 'p'),
  javascript: make(siJavascript, 'j'),
  'html-css': make(siHtml5, 'h'),
  react: make(siReact, 'r'),
  nodejs: make(siNodedotjs, 'n'),
  flask: make(siFlask, 'f'),
  webrtc: make(siWebrtc, 'w'),
  mongodb: make(siMongodb, 'm'),
  postgresql: make(siPostgresql, 'q'),
  supabase: make(siSupabase, 's'),
  git: make(siGit, 'g'),
  github: make(siGithub, 'b'),
  vercel: make(siVercel, 'v'),
};

// Brand colour, or null when it would be hard to see on the given theme.
export function brandColor(hex, isDark) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (isDark ? luma < 0.32 : luma > 0.72) return null;
  return `#${hex}`;
}
