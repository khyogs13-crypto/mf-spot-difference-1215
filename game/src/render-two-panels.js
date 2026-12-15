// Rendering: two near-identical illustrated panels side by side. The scene is
// painted fresh each frame from the object list (gradient sky, layered hills,
// water or ground, then the 27 object kinds), so a mended difference visibly
// heals and a fresh break visibly appears. Found differences get gold rings on
// BOTH panels; the counter of what still lies lives in the HUD.
import { PANEL_W, PANEL_H, rightPanelObject } from './scene-forge.js';
import { drawObject } from './object-painters.js';
import { clamp } from './seeded-rng.js';

export const PANEL_LEFT = { x: 24, y: 104 };
export const PANEL_RIGHT = { x: 652, y: 104 };

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}

function drawBackdrop(c, biome, t, dusk) {
  const sky = c.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, shade(biome.sky[2], -Math.round(dusk * 70)));
  sky.addColorStop(0.45, shade(biome.sky[1], -Math.round(dusk * 55)));
  sky.addColorStop(0.78, shade(biome.sky[0], -Math.round(dusk * 40)));
  sky.addColorStop(1, shade(biome.ground, -Math.round(dusk * 30)));
  c.fillStyle = sky; c.fillRect(0, 0, PANEL_W, PANEL_H);
  // Far hills
  c.fillStyle = shade(biome.hill, 26 - Math.round(dusk * 36));
  c.beginPath(); c.moveTo(0, 330);
  for (let x = 0; x <= PANEL_W; x += 38) c.lineTo(x, 330 - Math.sin(x * 0.011 + 1.7) * 44 - Math.cos(x * 0.004) * 22);
  c.lineTo(PANEL_W, PANEL_H); c.lineTo(0, PANEL_H); c.closePath(); c.fill();
  // Near hill
  c.fillStyle = shade(biome.hill, -Math.round(dusk * 30));
  c.beginPath(); c.moveTo(0, 392);
  for (let x = 0; x <= PANEL_W; x += 38) c.lineTo(x, 392 - Math.sin(x * 0.009 + 4.2) * 30);
  c.lineTo(PANEL_W, PANEL_H); c.lineTo(0, PANEL_H); c.closePath(); c.fill();
  // Distant village silhouettes on the far hill — identical in both panels,
  // pure scenery so the eye rests on the real objects.
  c.fillStyle = `rgba(30,22,52,${0.28 + dusk * 0.2})`;
  for (let i = 0; i < 7; i++) {
    const x = 36 + i * 86, base = 348 - Math.sin(x * 0.011 + 1.7) * 40;
    if (i % 2) { // tiny pine
      c.beginPath(); c.moveTo(x - 11, base); c.lineTo(x + 11, base); c.lineTo(x, base - 34); c.closePath(); c.fill();
    } else { // tiny house
      c.fillRect(x - 13, base - 18, 26, 18);
      c.beginPath(); c.moveTo(x - 16, base - 18); c.lineTo(x + 16, base - 18); c.lineTo(x, base - 32); c.closePath(); c.fill();
      c.fillStyle = `rgba(255,214,110,${0.35 + dusk * 0.6})`;
      c.fillRect(x - 3, base - 12, 6, 7);
      c.fillStyle = `rgba(30,22,52,${0.28 + dusk * 0.2})`;
    }
  }
  // Ground / water band
  if (biome.water) {
    const w = c.createLinearGradient(0, 400, 0, PANEL_H);
    w.addColorStop(0, shade(biome.water, 24 - Math.round(dusk * 34)));
    w.addColorStop(1, shade(biome.water, -34 - Math.round(dusk * 30)));
    c.fillStyle = w; c.fillRect(0, 404, PANEL_W, PANEL_H - 404);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = 424 + i * 11, off = Math.sin(t * 1.4 + i * 1.9) * 9;
      c.beginPath(); c.moveTo(30 + ((i * 173) % 480) + off, y); c.lineTo(78 + ((i * 173) % 480) + off, y); c.stroke();
    }
    // Wooden dock the ground row stands on
    c.fillStyle = shade('#8a5a33', -Math.round(dusk * 26));
    c.fillRect(0, 466, PANEL_W, 16);
    c.fillStyle = 'rgba(0,0,0,0.28)';
    for (let x = 0; x < PANEL_W; x += 46) c.fillRect(x, 466, 3, 16);
    c.fillRect(0, 466, PANEL_W, 3);
  } else {
    c.fillStyle = shade(biome.ground, -Math.round(dusk * 28));
    c.beginPath(); c.moveTo(0, 448);
    for (let x = 0; x <= PANEL_W; x += 38) c.lineTo(x, 448 - Math.sin(x * 0.013 + 0.6) * 13);
    c.lineTo(PANEL_W, PANEL_H); c.lineTo(0, PANEL_H); c.closePath(); c.fill();
    // Grass / ground speckles, fixed pattern so both panels match exactly
    c.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 46; i++) {
      const x = (i * 137.5) % PANEL_W, y = 452 + ((i * 89.3) % 58);
      c.beginPath(); c.ellipse(x, y, 7, 2.4, 0, 0, Math.PI * 2); c.fill();
    }
  }
}

const AMBIENT = {
  snow: { n: 42, col: 'rgba(255,255,255,0.9)', r: 2.6, fall: 26, sway: 14 },
  petals: { n: 26, col: 'rgba(255,183,213,0.85)', r: 3.4, fall: 20, sway: 26 },
  leaves: { n: 26, col: 'rgba(242,140,40,0.85)', r: 3.6, fall: 24, sway: 30 },
  fireflies: { n: 30, col: 'rgba(255,233,140,0.95)', r: 2.4, fall: -4, sway: 20 },
  bubbles: { n: 30, col: 'rgba(210,245,255,0.75)', r: 3.2, fall: -30, sway: 8 },
  sparkles: { n: 34, col: 'rgba(220,200,255,0.9)', r: 2.2, fall: 7, sway: 10 },
  stars: { n: 44, col: 'rgba(255,255,255,0.9)', r: 1.9, fall: 0, sway: 0 },
  dust: { n: 26, col: 'rgba(255,230,180,0.7)', r: 2.6, fall: 8, sway: 34 },
  gulls: { n: 0, col: '#fff', r: 2, fall: 0, sway: 0 },
};
function drawAmbient(c, biome, t) {
  const a = AMBIENT[biome.ambient] || AMBIENT.sparkles;
  c.fillStyle = a.col;
  for (let i = 0; i < a.n; i++) {
    const seedX = (i * 211.3) % PANEL_W, seedY = (i * 157.7) % PANEL_H;
    const y = ((seedY + t * a.fall) % (PANEL_H + 24) + PANEL_H + 24) % (PANEL_H + 24) - 12;
    const x = seedX + Math.sin(t * 0.9 + i * 2.3) * a.sway;
    const tw = a.fall === 0 ? 0.55 + 0.45 * Math.sin(t * 2.4 + i * 3.1) : 1;
    c.globalAlpha = 0.35 + 0.6 * Math.abs(tw);
    c.beginPath(); c.arc(x, y, a.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawPanel(c, board, origin, side, state, t) {
  c.save();
  c.translate(origin.x, origin.y);
  c.beginPath(); c.roundRect(0, 0, PANEL_W, PANEL_H, 16); c.clip();
  drawBackdrop(c, board.biome, t, state.dusk);
  // Objects back-to-front: sky, middle, ground, spares last.
  const order = { sky: 0, mid: 1, spare: 2, ground: 3 };
  const idxs = board.objects.map((_, i) => i).sort((a, b) => order[board.objects[a].row] - order[board.objects[b].row]);
  for (const idx of idxs) {
    const o = side === 'right' ? rightPanelObject(board, idx) : board.objects[idx];
    // Soft contact shadow for ground/mid objects
    if ((o.row === 'ground' || o.row === 'mid') && !o.hidden) {
      c.fillStyle = 'rgba(20,14,34,0.22)';
      c.beginPath(); c.ellipse(o.x, o.y + 40 * o.s, 30 * o.s, 7 * o.s, 0, 0, Math.PI * 2); c.fill();
    }
    drawObject(c, o, t);
  }
  drawAmbient(c, board.biome, t);
  // Nightfall darkness closes in over both panels equally.
  if (state.darkness > 0.01) {
    c.fillStyle = `rgba(10,8,34,${state.darkness * 0.62})`;
    c.fillRect(0, 0, PANEL_W, PANEL_H);
  }
  // Gold rings on mended differences — on both panels, always.
  for (const d of board.diffs) {
    if (!d.found) continue;
    const pop = clamp((state.now - d.foundAt) * 4, 0, 1);
    const r = 40 * (0.6 + 0.4 * pop) + Math.sin(t * 2.6 + d.id) * 1.6;
    c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
    c.strokeStyle = '#ffd166'; c.lineWidth = 4.4; c.stroke();
    c.beginPath(); c.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.8; c.stroke();
    // Check badge
    c.beginPath(); c.arc(d.x + r * 0.72, d.y - r * 0.72, 11, 0, Math.PI * 2);
    c.fillStyle = '#2fbf71'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2.8; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(d.x + r * 0.72 - 5, d.y - r * 0.72);
    c.lineTo(d.x + r * 0.72 - 1.4, d.y - r * 0.72 + 4);
    c.lineTo(d.x + r * 0.72 + 5.4, d.y - r * 0.72 - 4.4);
    c.stroke();
  }
  // Hint sparkle: a soft pulsing quadrant glow, never the exact spot.
  if (state.hint && state.now - state.hint.at < 2.6) {
    const k = 1 - (state.now - state.hint.at) / 2.6;
    const hx = state.hint.x, hy = state.hint.y;
    const g = c.createRadialGradient(hx, hy, 6, hx, hy, 128);
    g.addColorStop(0, `rgba(255,233,140,${0.5 * k})`); g.addColorStop(1, 'rgba(255,233,140,0)');
    c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 128, 0, Math.PI * 2); c.fill();
  }
  // Wrong-click X marks fade where the player guessed.
  for (const w of state.wrongMarks) {
    if (w.side !== side) continue;
    const k = 1 - (state.now - w.at) / 0.9;
    if (k <= 0) continue;
    c.globalAlpha = k; c.strokeStyle = '#ff5a6e'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w.x - 13, w.y - 13); c.lineTo(w.x + 13, w.y + 13);
    c.moveTo(w.x + 13, w.y - 13); c.lineTo(w.x - 13, w.y + 13);
    c.stroke(); c.globalAlpha = 1;
  }
  c.restore();
  // Panel frame + label
  c.beginPath(); c.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 16);
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,233,190,0.55)'; c.stroke();
  c.font = '700 15px Georgia, serif'; c.textAlign = 'left';
  c.fillStyle = 'rgba(20,14,34,0.55)';
  const label = side === 'left' ? '  THE ROOM AS IT WAS  ' : '  THE ROOM THAT LIES  ';
  const w = c.measureText(label).width;
  c.beginPath(); c.roundRect(origin.x + 12, origin.y + 10, w + 6, 24, 12); c.fill();
  c.fillStyle = '#ffe9be'; c.fillText(label, origin.x + 15, origin.y + 27);
}
