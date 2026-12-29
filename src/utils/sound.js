// Mechanical-key click made with WebAudio, so there are no audio files to load.
const STORAGE_KEY = 'sr-muted';
let ctx = null;
let noise = null;
let last = 0;
let muted = false;
try {
  muted = window.localStorage.getItem(STORAGE_KEY) === '1';
} catch {
  // storage unavailable
}

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0');
  } catch {
    // storage unavailable
  }
}

export function playKey({ soft = false } = {}) {
  // Browsers only allow audio after the visitor has clicked, tapped or typed
  if (muted || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!ctx) {
    ctx = new Audio();
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  if (ctx.state === 'suspended') ctx.resume();

  const now = ctx.currentTime;
  if (now - last < 0.035) return;
  last = now;
  const volume = soft ? 0.35 : 1;
  const pitch = 0.9 + Math.random() * 0.2;

  const click = ctx.createBufferSource();
  click.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2600 * pitch;
  const clickGain = ctx.createGain();
  clickGain.gain.value = 0.35 * volume;
  click.connect(filter).connect(clickGain).connect(ctx.destination);
  click.start(now);

  const thock = ctx.createOscillator();
  thock.frequency.setValueAtTime(190 * pitch, now);
  thock.frequency.exponentialRampToValueAtTime(70, now + 0.07);
  const thockGain = ctx.createGain();
  thockGain.gain.setValueAtTime(0.18 * volume, now);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  thock.connect(thockGain).connect(ctx.destination);
  thock.start(now);
  thock.stop(now + 0.09);
}
