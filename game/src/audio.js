// audio.js — all sound is synthesised with WebAudio; no audio files, no network.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when, slideTo) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, lowpass) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 1200;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export function sfxClick() { tone(660, 0.07, 'triangle', 0.10); }
export function sfxPickup() { tone(520, 0.09, 'triangle', 0.14); tone(780, 0.12, 'triangle', 0.12, 0.07); }
export function sfxOpen() { noise(0.18, 0.10, 900); tone(180, 0.16, 'sine', 0.10, 0, 120); }
export function sfxError() { tone(160, 0.16, 'square', 0.06); tone(120, 0.2, 'square', 0.05, 0.1); }
export function sfxTalk() { tone(440, 0.08, 'sine', 0.08); tone(554, 0.09, 'sine', 0.07, 0.08); }
export function sfxLight() {
  noise(0.7, 0.16, 2400);
  tone(220, 0.9, 'sine', 0.12, 0.05, 880);
  tone(330, 0.9, 'sine', 0.08, 0.15, 990);
}
export function sfxWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.16));
}
export function sfxLose() {
  const notes = [392, 330, 262, 196];
  notes.forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.2));
}
export function sfxStep() { noise(0.06, 0.05, 500); }
export function unlockAudio() { ensureCtx(); }
export function setMuted(m) { muted = m; }
