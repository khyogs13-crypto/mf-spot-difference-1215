// WebAudio sound, all synthesized (no audio files, works offline). Mend chimes
// climb a pentatonic ladder as the combo grows; every pitch is randomized +-10%
// so repeats never sound mechanical. A soft crack announces "something else broke".
let ctx = null;
let master = null;
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.32, delay = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq * (0.95 + Math.random() * 0.1), t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
const LADDER = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
export const sfx = {
  mend(combo) {
    const base = LADDER[Math.min(combo, LADDER.length - 1)];
    tone(base, 0.34, 'triangle', 0.36);
    tone(base * 2, 0.22, 'sine', 0.16, 0.03);
    tone(base * 1.5, 0.3, 'sine', 0.14, 0.07);
  },
  crack() { // something else just broke — low woody snap, deliberately quiet
    tone(190, 0.14, 'square', 0.1, 0, 70);
    tone(320, 0.09, 'triangle', 0.08, 0.02, 120);
  },
  wrong() { tone(165, 0.28, 'sawtooth', 0.13, 0, 110); tone(110, 0.34, 'triangle', 0.16, 0.04, 82); },
  hint() { tone(1318.51, 0.4, 'sine', 0.2); tone(1760, 0.5, 'sine', 0.14, 0.09); },
  bank() { [659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, 0.42, 'triangle', 0.26, i * 0.09)); },
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => tone(f, 0.55, 'triangle', 0.28, i * 0.11)); },
  lose() { [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, 0.5, 'triangle', 0.24, i * 0.16)); },
  tick() { tone(1046.5, 0.07, 'sine', 0.1); },
  click() { tone(740, 0.08, 'triangle', 0.14); },
};
