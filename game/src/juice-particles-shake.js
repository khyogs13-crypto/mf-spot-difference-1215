// Juice: pooled particles, trauma screen shake, hit-stop, floating score text and
// expanding mend rings. Every effect is cosmetic and gated by reduced-motion.
import { clamp } from './seeded-rng.js';

export const JUICE = { particles: true, shake: true, hitStop: true, flash: true };
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) { JUICE.shake = false; JUICE.hitStop = false; }

const MAX_PARTICLES = 420;
export class Juice {
  constructor() {
    this.pool = Array.from({ length: MAX_PARTICLES }, () => ({ alive: false }));
    this.cursor = 0;
    this.trauma = 0;
    this.hitStopUntil = 0;
    this.floaters = [];
    this.rings = [];
    this.time = 0;
  }
  spawn(x, y, vx, vy, life, size, color, grav = 260) {
    if (!JUICE.particles) return;
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    Object.assign(p, { alive: true, x, y, vx, vy, life, maxLife: life, size, color, grav });
  }
  burst(x, y, colors, n = 26, speed = 190) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.35 + Math.random() * 0.85);
      this.spawn(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 70, 0.55 + Math.random() * 0.55,
        2.4 + Math.random() * 3.6, colors[i % colors.length]);
    }
  }
  // Reward particles fly from the mend to the score display, so the points land
  // where they are counted.
  flyToScore(x, y, tx, ty, color) {
    for (let i = 0; i < 14; i++) {
      const p = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % MAX_PARTICLES;
      Object.assign(p, { alive: true, x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30,
        vx: 0, vy: 0, life: 0.75, maxLife: 0.75, size: 3.4, color, grav: 0, homing: { tx, ty } });
    }
  }
  addTrauma(amount) { if (JUICE.shake) this.trauma = clamp(this.trauma + amount, 0, 1); }
  hitStop(ms, now) { if (JUICE.hitStop) this.hitStopUntil = Math.max(this.hitStopUntil, now + ms / 1000); }
  floater(x, y, text, color = '#ffe9a8', size = 30) {
    this.floaters.push({ x, y, text, color, size, born: this.time, life: 1.15 });
  }
  ring(x, y, color = '#7dffb0') { this.rings.push({ x, y, color, born: this.time, life: 0.55 }); }
  update(dt) {
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    for (const p of this.pool) {
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) { p.alive = false; p.homing = null; continue; }
      if (p.homing) {
        const k = 1 - p.life / p.maxLife, ease = k * k;
        p.x += (p.homing.tx - p.x) * ease * 0.22;
        p.y += (p.homing.ty - p.y) * ease * 0.22;
      } else {
        p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }
    this.floaters = this.floaters.filter((f) => this.time - f.born < f.life);
    this.rings = this.rings.filter((r) => this.time - r.born < r.life);
  }
  shakeOffset() {
    const s = this.trauma * this.trauma;
    if (s <= 0.0001) return { x: 0, y: 0, rot: 0 };
    const t = this.time * 47;
    return {
      x: Math.sin(t * 1.3) * 13 * s,
      y: Math.cos(t * 1.7) * 10 * s,
      rot: Math.sin(t * 0.9) * 0.03 * s,
    };
  }
  draw(c) {
    for (const r of this.rings) {
      const k = (this.time - r.born) / r.life;
      c.beginPath(); c.arc(r.x, r.y, 18 + k * 62, 0, Math.PI * 2);
      c.strokeStyle = r.color; c.globalAlpha = (1 - k) * 0.9; c.lineWidth = 4 - k * 2.4; c.stroke();
      c.globalAlpha = 1;
    }
    for (const p of this.pool) {
      if (!p.alive) continue;
      c.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.size, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    for (const f of this.floaters) {
      const k = (this.time - f.born) / f.life;
      const pop = k < 0.18 ? 0.6 + (k / 0.18) * 0.55 : 1.15 - (k - 0.18) * 0.18;
      c.save();
      c.translate(f.x, f.y - k * 54); c.scale(pop, pop);
      c.font = `900 ${f.size}px Georgia, serif`; c.textAlign = 'center';
      c.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      c.lineWidth = 5; c.strokeStyle = 'rgba(30,20,45,0.9)';
      c.strokeText(f.text, 0, 0); c.fillStyle = f.color; c.fillText(f.text, 0, 0);
      c.restore();
    }
    c.globalAlpha = 1;
  }
}
