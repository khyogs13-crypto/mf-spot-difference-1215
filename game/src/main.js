// MENDWRECK — a spot-the-difference game with a dilemma: every difference you
// circle mends the room, and breaks another thing somewhere else. Chase the mend
// quota before dusk, or BANK your streak while it is still worth something.
// 12 biomes x 3 modes x 3 tiers = 108 boards, 27 object kinds, 8 ways to lie.
import { BIOMES, MODES, TIERS } from './twelve-biomes.js';
import { forgeBoard, breakAnother, PANEL_W, PANEL_H } from './scene-forge.js';
import { drawPanel, PANEL_LEFT, PANEL_RIGHT } from './render-two-panels.js';
import { Juice } from './juice-particles-shake.js';
import { unlockAudio, sfx } from './webaudio-chimes.js';
import { clamp, lerp } from './seeded-rng.js';

const cv = document.getElementById('cv');
const c = cv.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const juice = new Juice();

const S = {
  screen: 'menu', // menu | play | won | lost | banked
  mode: MODES[0], tier: TIERS[1], biomeIndex: 0, level: 1,
  board: null, now: 0, timeLeft: 0, totalTime: 1,
  score: 0, shownScore: 0, combo: 0, bestCombo: 0, strikes: 0, hints: 3,
  mended: 0, wrongMarks: [], hint: null, toast: null, toastAt: -9,
  dusk: 0, darkness: 0, lastTickSec: -1, buttons: [], seed: 1,
  best: 0, flash: 0,
};
try { S.best = Number(localStorage.getItem('mendwreck-best') || 0); } catch { S.best = 0; }

function toast(text, color = '#ffe9a8') { S.toast = { text, color }; S.toastAt = S.now; }
function unfound() { return S.board.diffs.filter((d) => !d.found); }
function quota() { return S.mode.id === 'mendwreck' ? S.tier.quota : S.tier.diffs; }
function bankMultiplier() { return 1 + S.combo * 0.25; }

function newBoard(seed, biomeIndex) {
  S.seed = seed; S.biomeIndex = ((biomeIndex % BIOMES.length) + BIOMES.length) % BIOMES.length;
  S.board = forgeBoard(seed, S.biomeIndex, S.tier.diffs);
  S.timeLeft = S.tier.seconds; S.totalTime = S.tier.seconds;
  S.combo = 0; S.bestCombo = 0; S.strikes = 0; S.hints = 3; S.mended = 0;
  S.wrongMarks = []; S.hint = null; S.darkness = 0; S.lastTickSec = -1;
}
function startPlay(seed = (Math.random() * 1e9) | 0, biomeIndex = S.biomeIndex) {
  newBoard(seed, biomeIndex);
  S.score = 0; S.shownScore = 0;
  S.screen = 'play';
  toast(S.mode.id === 'mendwreck'
    ? 'Circle a difference — but every mend breaks something else!'
    : S.mode.id === 'nightfall' ? 'Each mend dims the light. Finish before dark!'
    : 'Find every lie. Nothing new will break.', '#ffe9a8');
}

// ---- core verbs -----------------------------------------------------------
function mend(diff, panelOrigin) {
  diff.found = true; diff.foundAt = S.now;
  S.mended++; S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
  const gained = 100 + (S.combo - 1) * 40 + Math.round(S.timeLeft);
  S.score += gained;
  const gx = panelOrigin.x + diff.x, gy = panelOrigin.y + diff.y;
  juice.burst(gx, gy, ['#ffd166', '#7dffb0', '#ffffff', '#ff9ecb'], 30, 220);
  juice.ring(gx, gy);
  juice.flyToScore(gx, gy, 1135, 40, '#ffd166');
  juice.floater(gx, gy - 46, `+${gained}`, '#ffe9a8', 32);
  if (S.combo >= 3) juice.floater(gx, gy - 84, `COMBO x${S.combo}`, '#ff9ecb', 24);
  juice.hitStop(65, S.now); juice.addTrauma(0.16);
  sfx.mend(S.combo - 1);
  const obj = S.board.objects[diff.obj];
  obj.wobble = 1;
  S.timeLeft = Math.min(S.totalTime, S.timeLeft + 2); // a mend buys two seconds of light

  if (S.mode.id === 'nightfall') S.darkness = clamp(S.mended / quota(), 0, 1) * 0.85;

  const done = S.mode.id === 'classic' ? unfound().length === 0 : S.mended >= quota();
  if (done) return endBoard('won');

  if (S.mode.id === 'mendwreck') {
    // THE TWIST: mending breaks something else, somewhere else.
    const fresh = breakAnother(S.board, diff.x, diff.y, S.now);
    if (fresh) {
      const broken = S.board.objects[fresh.obj];
      broken.wobble = 1;
      setTimeout(() => sfx.crack(), 160);
      toast('Mended! …and something else just broke.', '#ffb37d');
    }
  } else if (S.mode.id === 'nightfall') {
    toast(`Mended ${S.mended}/${quota()} — the light dims…`, '#b9cdf2');
  } else {
    toast(`Mended! ${unfound().length} still lying.`, '#7dffb0');
  }
}
function wrongGuess(x, y, side) {
  S.combo = 0; S.strikes++;
  S.timeLeft = Math.max(0, S.timeLeft - 6);
  S.wrongMarks.push({ x, y, side, at: S.now });
  juice.addTrauma(0.42); juice.hitStop(45, S.now);
  const origin = side === 'left' ? PANEL_LEFT : PANEL_RIGHT;
  juice.floater(origin.x + x, origin.y + y - 34, '-6s', '#ff8a9a', 28);
  sfx.wrong();
  toast(S.strikes >= 3 ? 'Three strikes — the room wins this time.' : `That was honest. Strike ${S.strikes}/3, -6 seconds.`, '#ff8a9a');
  if (S.strikes >= 3) endBoard('lost');
}
function useHint() {
  if (S.screen !== 'play' || S.hints <= 0) return;
  const pool = unfound();
  if (!pool.length) return;
  const d = pool[(Math.random() * pool.length) | 0];
  S.hints--; S.combo = 0; S.score = Math.max(0, S.score - 75);
  S.hint = { x: d.x, y: d.y, at: S.now };
  sfx.hint();
  toast('A glow gathers near one lie… (-75)', '#ffe9a8');
}
function bank() {
  if (S.screen !== 'play' || S.mode.id !== 'mendwreck' || S.mended < 3) return;
  S.score = Math.round(S.score * bankMultiplier());
  endBoard('banked');
}
function endBoard(kind) {
  S.screen = kind;
  if (kind === 'won') {
    S.score += Math.round(S.timeLeft) * 5;
    sfx.win();
    for (let i = 0; i < 5; i++) {
      juice.burst(220 + i * 210, 180 + (i % 2) * 90, ['#ffd166', '#7dffb0', '#ff9ecb', '#7ec8e3'], 42, 300);
    }
  } else if (kind === 'banked') sfx.bank();
  else { sfx.lose(); juice.addTrauma(0.5); }
  if (S.score > S.best) {
    S.best = S.score;
    try { localStorage.setItem('mendwreck-best', String(S.best)); } catch { /* offline/private */ }
  }
}

// ---- input: click either panel, generous hitboxes -------------------------
function canvasPoint(ev) {
  const r = cv.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
}
cv.addEventListener('pointerdown', (ev) => {
  unlockAudio();
  const p = canvasPoint(ev);
  for (const b of S.buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { b.onClick(); return; }
  }
  if (S.screen !== 'play') return;
  for (const [side, origin] of [['left', PANEL_LEFT], ['right', PANEL_RIGHT]]) {
    const lx = p.x - origin.x, ly = p.y - origin.y;
    if (lx < 0 || ly < 0 || lx > PANEL_W || ly > PANEL_H) continue;
    const hit = unfound()
      .map((d) => ({ d, dist: Math.hypot(d.x - lx, d.y - ly) }))
      .filter(({ d, dist }) => dist <= d.r + 14) // hitbox larger than the ring
      .sort((a, b) => a.dist - b.dist)[0];
    if (hit) mend(hit.d, origin); else wrongGuess(lx, ly, side);
    return;
  }
});
window.addEventListener('keydown', (ev) => {
  unlockAudio();
  const k = ev.code;
  if (k === 'KeyH') useHint();
  else if (k === 'KeyB') bank();
  else if (k === 'KeyN' && S.screen !== 'menu') { S.level++; startPlay((Math.random() * 1e9) | 0, S.biomeIndex + 1); }
  else if (k === 'Space' || k === 'Enter') {
    if (S.screen === 'menu') startPlay();
    else if (S.screen !== 'play') { S.level++; startPlay((Math.random() * 1e9) | 0, S.biomeIndex + 1); }
    ev.preventDefault();
  } else if (S.screen === 'menu' && ['Digit1', 'Digit2', 'Digit3'].includes(k)) {
    S.mode = MODES[Number(k.slice(-1)) - 1]; sfx.click();
  }
});

// ---- update: fixed timestep ----------------------------------------------
function update(dt) {
  S.now += dt;
  juice.update(dt);
  S.shownScore += (S.score - S.shownScore) * Math.min(1, dt * 7);
  if (Math.abs(S.score - S.shownScore) < 1) S.shownScore = S.score;
  for (const o of S.board.objects) if (o.wobble) o.wobble = Math.max(0, o.wobble - dt * 2.2);
  S.wrongMarks = S.wrongMarks.filter((w) => S.now - w.at < 0.95);
  if (S.screen !== 'play') return;
  S.timeLeft -= dt;
  S.dusk = clamp(1 - S.timeLeft / S.totalTime, 0, 1) * 0.85;
  const sec = Math.ceil(S.timeLeft);
  if (sec <= 5 && sec >= 1 && sec !== S.lastTickSec) { S.lastTickSec = sec; sfx.tick(); }
  if (S.timeLeft <= 0) { S.timeLeft = 0; toast('Dusk fell. The lies keep the room.', '#ff8a9a'); endBoard('lost'); }
}

// ---- drawing ---------------------------------------------------------------
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function button(x, y, w, h, label, onClick, opts = {}) {
  const { fill = '#3a2a5f', text = '#ffe9be', size = 17, disabled = false } = opts;
  rr(x, y, w, h, 12);
  c.fillStyle = disabled ? '#2a2438' : fill; c.fill();
  c.lineWidth = 2; c.strokeStyle = disabled ? 'rgba(255,255,255,0.14)' : 'rgba(255,233,190,0.6)'; c.stroke();
  c.font = `800 ${size}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = disabled ? 'rgba(255,233,190,0.35)' : text;
  c.fillText(label, x + w / 2, y + h / 2 + 1);
  c.textBaseline = 'alphabetic';
  if (!disabled) S.buttons.push({ x, y, w, h, onClick });
}
function drawHud() {
  c.fillStyle = '#1d1533'; c.fillRect(0, 0, W, 96);
  c.fillStyle = '#17102a'; c.fillRect(0, 640, W, 80);
  c.textAlign = 'left';
  c.font = '900 34px Georgia, serif'; c.fillStyle = '#ffd166';
  c.fillText('MENDWRECK', 24, 44);
  c.font = '700 15px Georgia, serif'; c.fillStyle = '#cbb9e8';
  c.fillText(`${S.board.biome.name} · Level ${S.level} · ${S.mode.label} · ${S.tier.label}`, 25, 70);
  // Centre counters: mended quota + how many still lie (the required counter)
  c.textAlign = 'center';
  c.font = '900 30px Georgia, serif'; c.fillStyle = '#7dffb0';
  c.fillText(`MENDED ${S.mended}/${quota()}`, 520, 44);
  c.font = '900 30px Georgia, serif'; c.fillStyle = '#ff9ecb';
  c.fillText(`STILL BROKEN: ${unfound().length}`, 790, 44);
  // Pips for mended
  for (let i = 0; i < quota(); i++) {
    c.beginPath(); c.arc(520 - (quota() - 1) * 11 + i * 22, 66, 7, 0, Math.PI * 2);
    c.fillStyle = i < S.mended ? '#2fbf71' : 'rgba(255,255,255,0.18)'; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,0.5)'; c.stroke();
  }
  c.font = '700 15px Georgia, serif'; c.fillStyle = '#cbb9e8';
  c.fillText(S.mode.id === 'mendwreck' ? 'each mend breaks another thing' : S.mode.blurb, 790, 70);
  // Score count-up + combo + strikes
  c.textAlign = 'right';
  c.font = '900 32px Georgia, serif'; c.fillStyle = '#ffe9a8';
  c.fillText(String(Math.round(S.shownScore)), 1256, 44);
  c.font = '700 13px Georgia, serif'; c.fillStyle = '#cbb9e8';
  c.fillText(`SCORE${S.best ? ` · BEST ${S.best}` : ''}`, 1256, 62);
  if (S.combo >= 2) {
    c.font = '900 20px Georgia, serif'; c.fillStyle = '#ff9ecb'; c.textAlign = 'center';
    c.fillText(`COMBO x${S.combo}`, 1045, 44);
  }
  c.textAlign = 'left'; c.font = '20px Georgia, serif';
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i < 3 - S.strikes ? '#ff5a6e' : 'rgba(255,255,255,0.16)';
    c.fillText('♥', 1000 + i * 26, 70);
  }
  // Timer / dusk bar
  const frac = clamp(S.timeLeft / S.totalTime, 0, 1);
  rr(24, 82, W - 48, 9, 5); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  const grad = c.createLinearGradient(24, 0, W - 24, 0);
  grad.addColorStop(0, '#ff9d5c'); grad.addColorStop(1, '#ffd166');
  rr(24, 82, (W - 48) * frac, 9, 5);
  c.fillStyle = S.timeLeft <= 10 && S.screen === 'play' ? '#ff5a6e' : grad; c.fill();
  c.font = '800 13px Georgia, serif'; c.fillStyle = '#ffe9be'; c.textAlign = 'right';
  c.fillText(`${Math.ceil(S.timeLeft)}s of light`, 1256, 79);
}
function drawBottomBar() {
  const y = 654;
  button(24, y, 170, 50, `HINT (${S.hints})  H`, useHint, { disabled: S.screen !== 'play' || S.hints <= 0 });
  if (S.mode.id === 'mendwreck') {
    button(208, y, 250, 50, S.mended >= 3 ? `BANK x${bankMultiplier().toFixed(2)}  B` : 'BANK (mend 3 first)',
      bank, { fill: '#7a4a12', disabled: S.screen !== 'play' || S.mended < 3 });
  } else {
    button(208, y, 250, 50, S.mode.id === 'classic' ? 'CLASSIC — nothing new breaks' : 'NIGHTFALL — light dims per mend',
      () => {}, { disabled: true, size: 15 });
  }
  button(472, y, 190, 50, 'NEW BOARD  N', () => { S.level++; startPlay((Math.random() * 1e9) | 0, S.biomeIndex + 1); },
    { disabled: S.screen === 'menu' });
  button(676, y, 130, 50, 'MENU', () => { S.screen = 'menu'; sfx.click(); });
  c.font = 'italic 700 15.5px Georgia, serif'; c.fillStyle = '#cbb9e8'; c.textAlign = 'right';
  c.fillText('Click a difference in either panel — wrong guesses cost 6s.', 1256, y + 32);
}
function drawToast() {
  if (!S.toast || S.now - S.toastAt > 3.4) return;
  const k = clamp((S.now - S.toastAt) * 5, 0, 1);
  const fade = S.now - S.toastAt > 2.8 ? 1 - (S.now - S.toastAt - 2.8) / 0.6 : 1;
  c.save(); c.globalAlpha = fade;
  c.font = '900 23px Georgia, serif'; c.textAlign = 'center';
  const w = c.measureText(S.toast.text).width + 44;
  const y = 618 - (1 - k) * 14;
  rr(W / 2 - w / 2, y - 30, w, 42, 21);
  c.fillStyle = 'rgba(24,16,44,0.88)'; c.fill();
  c.lineWidth = 2; c.strokeStyle = S.toast.color; c.stroke();
  c.fillStyle = S.toast.color; c.fillText(S.toast.text, W / 2, y);
  c.restore();
}
function card(x, y, w, h) {
  rr(x, y, w, h, 22);
  c.fillStyle = 'rgba(26,18,48,0.94)'; c.fill();
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,209,102,0.75)'; c.stroke();
}
function drawMenu() {
  c.fillStyle = 'rgba(14,10,28,0.45)'; c.fillRect(0, 96, W, 544);
  card(290, 122, 700, 492);
  c.textAlign = 'center';
  c.font = '900 58px Georgia, serif'; c.fillStyle = '#ffd166';
  c.fillText('MENDWRECK', W / 2, 196);
  c.font = 'italic 700 21px Georgia, serif'; c.fillStyle = '#ffe9be';
  c.fillText('Every difference you circle mends the room —', W / 2, 232);
  c.fillText('and breaks another thing somewhere else.', W / 2, 260);
  c.font = '700 16px Georgia, serif'; c.fillStyle = '#cbb9e8';
  c.fillText('Chase the mend quota before dusk, or BANK your streak while it lasts.', W / 2, 290);
  MODES.forEach((m, i) => {
    button(340 + i * 208, 312, 196, 54, m.label, () => { S.mode = m; sfx.click(); },
      { fill: S.mode === m ? '#8a5a12' : '#3a2a5f', size: 19 });
  });
  c.font = 'italic 700 15.5px Georgia, serif'; c.fillStyle = '#ff9ecb';
  c.fillText(S.mode.blurb, W / 2, 392);
  TIERS.forEach((t, i) => {
    button(400 + i * 168, 408, 156, 44, `${t.label} · ${t.diffs} lies`, () => { S.tier = t; newBoard(S.seed, S.biomeIndex); sfx.click(); },
      { fill: S.tier === t ? '#2f6d4f' : '#3a2a5f', size: 16 });
  });
  button(400, 466, 52, 44, '◀', () => { newBoard((Math.random() * 1e9) | 0, S.biomeIndex - 1); sfx.click(); });
  c.font = '900 21px Georgia, serif'; c.fillStyle = '#ffe9be';
  c.fillText(`${S.board.biome.name}  (${S.biomeIndex + 1}/12)`, W / 2, 495);
  button(828, 466, 52, 44, '▶', () => { newBoard((Math.random() * 1e9) | 0, S.biomeIndex + 1); sfx.click(); });
  button(490, 524, 300, 62, '▶  START MENDING', () => startPlay(S.seed, S.biomeIndex), { fill: '#b85c14', size: 24 });
  c.font = '700 14.5px Georgia, serif'; c.fillStyle = '#9a8ab8';
  c.fillText('12 biomes · 27 object kinds · 8 ways to lie · 3 modes · 108 boards · H hint · B bank', W / 2, 606);
}
function drawEnd() {
  c.fillStyle = 'rgba(14,10,28,0.26)'; c.fillRect(0, 96, W, 544);
  card(370, 196, 540, 330);
  c.textAlign = 'center';
  const titles = { won: 'THE ROOM IS WHOLE!', banked: 'STREAK BANKED!', lost: 'DUSK KEEPS THE LIES' };
  const subs = {
    won: `You mended ${S.mended} lies in ${S.board.biome.name} with ${Math.ceil(S.timeLeft)}s of light to spare.`,
    banked: `You walked away with ${S.mended} mends at x${bankMultiplier().toFixed(2)} — before the room broke you.`,
    lost: `The ${unfound().length} circled lies were still hiding. They glow red above.`,
  };
  c.font = '900 42px Georgia, serif';
  c.fillStyle = S.screen === 'lost' ? '#ff8a9a' : '#ffd166';
  c.fillText(titles[S.screen], W / 2, 272);
  c.font = '700 17.5px Georgia, serif'; c.fillStyle = '#ffe9be';
  // simple wrap
  const words = subs[S.screen].split(' '); let line = '', ly = 312;
  for (const word of words) {
    if (c.measureText(`${line} ${word}`).width > 470) { c.fillText(line, W / 2, ly); ly += 26; line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  c.fillText(line, W / 2, ly);
  c.font = '900 34px Georgia, serif'; c.fillStyle = '#7dffb0';
  c.fillText(`SCORE ${S.score}`, W / 2, ly + 52);
  c.font = '700 16px Georgia, serif'; c.fillStyle = '#cbb9e8';
  c.fillText(`best combo x${S.bestCombo} · best score ${S.best}`, W / 2, ly + 82);
  button(440, 446, 190, 56, 'NEXT BOARD ▶', () => { S.level++; startPlay((Math.random() * 1e9) | 0, S.biomeIndex + 1); },
    { fill: '#b85c14', size: 19 });
  button(650, 446, 190, 56, 'MENU', () => { S.screen = 'menu'; sfx.click(); }, { size: 19 });
}
function draw() {
  S.buttons = [];
  c.fillStyle = '#141021'; c.fillRect(0, 0, W, H);
  const sh = juice.shakeOffset();
  c.save();
  c.translate(W / 2 + sh.x, H / 2 + sh.y); c.rotate(sh.rot); c.translate(-W / 2, -H / 2);
  const state = { now: S.now, dusk: S.dusk, darkness: S.darkness, hint: S.hint, wrongMarks: S.wrongMarks };
  drawPanel(c, S.board, PANEL_LEFT, 'left', state, S.now);
  drawPanel(c, S.board, PANEL_RIGHT, 'right', state, S.now);
  if (S.screen === 'lost') { // reveal what was still hiding
    for (const origin of [PANEL_LEFT, PANEL_RIGHT]) {
      for (const d of unfound()) {
        c.beginPath(); c.arc(origin.x + d.x, origin.y + d.y, 42 + Math.sin(S.now * 4) * 3, 0, Math.PI * 2);
        c.strokeStyle = '#ff5a6e'; c.lineWidth = 4; c.stroke();
      }
    }
  }
  c.restore();
  drawHud();
  drawBottomBar();
  if (S.screen === 'menu') drawMenu();
  else if (S.screen !== 'play') drawEnd();
  drawToast();
  juice.draw(c);
}

// ---- boot + screenshot staging ---------------------------------------------
function stageShot(name) {
  const seed = Number(params.get('seed') || 1215);
  // Pre-mend lies whose object stays visible, so gold rings always circle
  // something real in the screenshots (never an empty patch of sky).
  const preMend = (n) => {
    const visible = unfound().filter((d) => d.lie !== 'appear' && d.lie !== 'vanish');
    for (let i = 0; i < Math.min(n, visible.length); i++) { visible[i].found = true; visible[i].foundAt = -2; }
  };
  if (name === 'cover') {
    S.mode = MODES[0]; S.tier = TIERS[1];
    startPlay(seed, 0); // Harbor Dawn, mendwreck twist
    preMend(4);
    S.mended = 4; S.combo = 4; S.score = 1240; S.shownScore = 1240; S.timeLeft = 71;
    breakAnother(S.board, 100, 100, 0);
    toast('Mended! …and something else just broke.', '#ffb37d');
  } else if (name === 'play') {
    S.mode = MODES[1]; S.tier = TIERS[1];
    startPlay(seed + 7, 4); // Mushroom Hollow, classic
    preMend(3);
    S.mended = 3; S.combo = 3; S.score = 860; S.shownScore = 860; S.timeLeft = 64;
    toast('Mended! 6 still lying.', '#7dffb0');
  } else if (name === 'night') {
    S.mode = MODES[2]; S.tier = TIERS[2];
    startPlay(seed + 13, 8); // Lantern Festival, nightfall
    preMend(5);
    S.mended = 5; S.combo = 5; S.score = 1730; S.shownScore = 1730; S.timeLeft = 38;
    S.darkness = 0.34;
    toast('Mended 5/12 — the light dims…', '#b9cdf2');
  } else if (name === 'win') {
    S.mode = MODES[0]; S.tier = TIERS[1];
    startPlay(seed, 7); // Autumn Orchard
    preMend(8);
    for (const d of S.board.diffs) { d.found = true; d.foundAt = -2; }
    S.mended = 12; S.combo = 9; S.bestCombo = 9; S.score = 3415; S.shownScore = 3415; S.timeLeft = 23;
    S.best = 3415; S.toastAt = -99;
    S.screen = 'won';
    for (let i = 0; i < 5; i++) juice.burst(220 + i * 210, 170 + (i % 2) * 80, ['#ffd166', '#7dffb0', '#ff9ecb'], 36, 260);
  }
}
const shot = params.get('shot');
if (shot) stageShot(shot);
else newBoard(1215, 0); // live scene behind the menu from the first frame

let last = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(tms) {
  requestAnimationFrame(frame);
  const nowMs = performance.now();
  let dt = Math.min(0.1, (nowMs - last) / 1000);
  last = nowMs;
  if (shot) dt = 0; // staged screenshots hold still (ambient uses S.now)
  acc += dt;
  while (acc >= STEP) {
    if (S.now < juice.hitStopUntil) { juice.update(STEP); S.now += STEP; } // freeze sim, keep juice
    else update(STEP);
    acc -= STEP;
  }
  draw();
}
requestAnimationFrame(frame);

// Test hooks for headless play-testing (read-only state + scripted clicks).
window.__mendwreck = {
  state: () => ({ screen: S.screen, mended: S.mended, unfound: unfound().length, score: S.score,
    strikes: S.strikes, timeLeft: Math.round(S.timeLeft), biome: S.board.biome.name, mode: S.mode.id }),
  start: () => startPlay(4242, 0),
  clickDiff: (i = 0) => {
    const d = unfound()[i]; if (!d) return false;
    const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent('pointerdown', {
      clientX: r.left + ((PANEL_RIGHT.x + d.x) / W) * r.width,
      clientY: r.top + ((PANEL_RIGHT.y + d.y) / H) * r.height, bubbles: true,
    }));
    return true;
  },
  clickWrong: () => {
    const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent('pointerdown', {
      clientX: r.left + ((PANEL_LEFT.x + 302) / W) * r.width,
      clientY: r.top + ((PANEL_LEFT.y + 178) / H) * r.height, bubbles: true,
    }));
  },
  bank, hint: useHint,
};
