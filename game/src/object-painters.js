// 27 hand-drawn object kinds, each painted from code (no images, works offline).
// Every object carries colourway / flip / detail-count / lit state, because those
// four knobs plus vanish / appear / resize / shift are the 8 ways a panel can lie.
export const COLORWAYS = ['#e4572e', '#f2a541', '#7fb069', '#4a90d9', '#9b5de5', '#ef476f', '#06d6a0', '#ffd166'];
const INK = 'rgba(38,28,48,0.85)';

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function tri(c, x1, y1, x2, y2, x3, y3) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); }
function fillStroke(c, col) { c.fillStyle = col; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); }
function dots(c, n, x, y, spread, col, r = 3) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) { circ(c, x + (i - (n - 1) / 2) * spread, y + (i % 2) * 5, r); c.fill(); }
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,220,120,0)');
  c.fillStyle = g; circ(c, x, y, r); c.fill();
}

const PAINTERS = {
  sun(c, o, t) {
    const r = 26 * o.s;
    c.strokeStyle = '#f2a541'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.sin(t * 0.6) * 0.05;
      c.beginPath(); c.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
      c.lineTo(Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65); c.stroke();
    }
    circ(c, 0, 0, r); fillStroke(c, '#ffd166');
    c.fillStyle = INK; circ(c, -8 * o.s, -3 * o.s, 2.6); c.fill(); circ(c, 8 * o.s, -3 * o.s, 2.6); c.fill();
    c.beginPath(); c.arc(0, 3 * o.s, 9 * o.s, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    dots(c, o.detail, 0, -r - 12, 12, '#fff3c4', 3.4);
  },
  moon(c, o) {
    const r = 24 * o.s;
    c.beginPath();
    c.arc(0, 0, r, Math.PI * 0.42, Math.PI * 1.58);
    c.quadraticCurveTo(r * 0.55, 0, Math.cos(Math.PI * 0.42) * r, Math.sin(Math.PI * 0.42) * r);
    c.closePath(); fillStroke(c, '#f6ead2');
    c.fillStyle = '#e0cda0'; circ(c, -11 * o.s, 7 * o.s, 4); c.fill(); circ(c, -15 * o.s, -7 * o.s, 3); c.fill();
    if (o.lit) glow(c, -8 * o.s, 0, 40 * o.s, 'rgba(255,240,190,0.45)');
    dots(c, o.detail, 22 * o.s, 16 * o.s, 11, '#ffe9a8', 3);
  },
  cloud(c, o, t) {
    const bob = Math.sin(t * 0.9 + o.seed) * 2;
    c.translate(0, bob);
    const col = o.lit ? '#ffffff' : '#cfd8ea';
    c.fillStyle = col;
    circ(c, -20 * o.s, 6 * o.s, 15 * o.s); c.fill();
    circ(c, 0, -5 * o.s, 20 * o.s); c.fill();
    circ(c, 21 * o.s, 6 * o.s, 14 * o.s); c.fill();
    rr(c, -30 * o.s, 2 * o.s, 62 * o.s, 15 * o.s, 8 * o.s); c.fill();
    c.fillStyle = 'rgba(140,160,200,0.35)';
    c.beginPath(); c.ellipse(2 * o.s, 13 * o.s, 26 * o.s, 5 * o.s, 0, 0, Math.PI * 2); c.fill();
    dots(c, o.detail, 0, 26 * o.s, 13, '#7ec8e3', 3);
  },
  star(c, o, t) {
    const tw = 1 + Math.sin(t * 3 + o.seed * 7) * 0.12, r = 15 * o.s * tw;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); fillStroke(c, o.lit ? '#ffd166' : '#8a93b8');
    dots(c, o.detail, 0, r + 9, 10, '#ffe9a8', 2.6);
  },
  bird(c, o, t) {
    const flap = Math.sin(t * 7 + o.seed * 9) * 7 * o.s;
    c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20 * o.s, flap); c.quadraticCurveTo(-8 * o.s, -8 * o.s, 0, 0);
    c.quadraticCurveTo(8 * o.s, -8 * o.s, 20 * o.s, flap); c.stroke();
    circ(c, 0, 1 * o.s, 4.5 * o.s); fillStroke(c, COLORWAYS[o.color]);
    dots(c, o.detail, 0, 16 * o.s, 10, '#ffffff', 2.4);
  },
  balloon(c, o, t) {
    c.translate(0, Math.sin(t * 1.1 + o.seed) * 4);
    c.beginPath(); c.ellipse(0, -16 * o.s, 23 * o.s, 26 * o.s, 0, 0, Math.PI * 2); fillStroke(c, COLORWAYS[o.color]);
    c.save(); c.beginPath(); c.ellipse(0, -16 * o.s, 23 * o.s, 26 * o.s, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = COLORWAYS[(o.color + 3) % 8];
    c.fillRect(-8 * o.s, -44 * o.s, 16 * o.s, 58 * o.s);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(-11 * o.s, -24 * o.s, 6 * o.s, 15 * o.s, 0.3, 0, Math.PI * 2); c.fill();
    c.restore();
    dots(c, o.detail, 0, -16 * o.s, 11, '#ffffff', 3.2);
    c.strokeStyle = INK; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-8 * o.s, 7 * o.s); c.lineTo(-6 * o.s, 20 * o.s);
    c.moveTo(8 * o.s, 7 * o.s); c.lineTo(6 * o.s, 20 * o.s); c.stroke();
    rr(c, -8 * o.s, 20 * o.s, 16 * o.s, 12 * o.s, 2); fillStroke(c, '#a9713f');
  },
  kite(c, o, t) {
    c.translate(0, Math.sin(t * 1.4 + o.seed) * 5); c.rotate(Math.sin(t + o.seed) * 0.12);
    tri(c, 0, -26 * o.s, 17 * o.s, 0, 0, 30 * o.s); fillStroke(c, COLORWAYS[o.color]);
    tri(c, 0, -26 * o.s, -17 * o.s, 0, 0, 30 * o.s); fillStroke(c, COLORWAYS[(o.color + 3) % 8]);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, 30 * o.s); c.quadraticCurveTo(12 * o.s, 46 * o.s, 2 * o.s, 62 * o.s); c.stroke();
    dots(c, o.detail, 6 * o.s, 44 * o.s, 9, COLORWAYS[o.color], 3.4);
  },
  house(c, o) {
    rr(c, -27 * o.s, -8 * o.s, 54 * o.s, 44 * o.s, 3); fillStroke(c, o.lit ? '#f6ead2' : '#cbb9a0');
    tri(c, -34 * o.s, -8 * o.s, 34 * o.s, -8 * o.s, 0, -38 * o.s); fillStroke(c, COLORWAYS[o.color]);
    rr(c, -8 * o.s, 12 * o.s, 16 * o.s, 24 * o.s, 6 * o.s); fillStroke(c, '#7a4a2b');
    if (o.lit) glow(c, -18 * o.s, 8 * o.s, 26 * o.s, 'rgba(255,214,110,0.55)');
    rr(c, -23 * o.s, 1 * o.s, 11 * o.s, 13 * o.s, 2); fillStroke(c, o.lit ? '#ffd166' : '#5a6a8a');
    rr(c, 12 * o.s, 1 * o.s, 11 * o.s, 13 * o.s, 2); fillStroke(c, o.lit ? '#ffd166' : '#5a6a8a');
    dots(c, o.detail, 0, -20 * o.s, 12, '#ffffff', 3);
  },
  lighthouse(c, o, t) {
    tri(c, -15 * o.s, 38 * o.s, 15 * o.s, 38 * o.s, 9 * o.s, -30 * o.s);
    c.lineTo(-9 * o.s, -30 * o.s); c.closePath(); fillStroke(c, '#f4f1ea');
    c.fillStyle = COLORWAYS[o.color];
    c.fillRect(-12.5 * o.s, 8 * o.s, 25 * o.s, 12 * o.s); c.fillRect(-10.5 * o.s, -18 * o.s, 21 * o.s, 11 * o.s);
    if (o.lit) {
      const a = Math.sin(t * 0.8 + o.seed) * 0.5;
      c.save(); c.rotate(a); c.fillStyle = 'rgba(255,224,130,0.4)';
      tri(c, 0, -38 * o.s, 95 * o.s, -58 * o.s, 95 * o.s, -16 * o.s); c.fill(); c.restore();
      glow(c, 0, -38 * o.s, 30 * o.s, 'rgba(255,224,130,0.8)');
    }
    rr(c, -8 * o.s, -46 * o.s, 16 * o.s, 16 * o.s, 2); fillStroke(c, o.lit ? '#ffd166' : '#5a6a8a');
    tri(c, -12 * o.s, -46 * o.s, 12 * o.s, -46 * o.s, 0, -58 * o.s); fillStroke(c, INK);
    dots(c, o.detail, 0, 48 * o.s, 11, '#ffffff', 3);
  },
  boat(c, o, t) {
    c.translate(0, Math.sin(t * 1.6 + o.seed) * 2.5); c.rotate(Math.sin(t * 1.3 + o.seed) * 0.04);
    c.beginPath(); c.moveTo(-32 * o.s, 8 * o.s); c.lineTo(32 * o.s, 8 * o.s);
    c.lineTo(20 * o.s, 26 * o.s); c.lineTo(-20 * o.s, 26 * o.s); c.closePath(); fillStroke(c, COLORWAYS[o.color]);
    c.strokeStyle = '#7a4a2b'; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(0, 8 * o.s); c.lineTo(0, -38 * o.s); c.stroke();
    tri(c, 2 * o.s, -38 * o.s, 2 * o.s, 2 * o.s, 26 * o.s, 2 * o.s); fillStroke(c, '#ffffff');
    tri(c, -2 * o.s, -32 * o.s, -2 * o.s, 2 * o.s, -20 * o.s, 2 * o.s); fillStroke(c, o.lit ? '#ffd166' : '#e8e0d0');
    dots(c, o.detail, 0, 16 * o.s, 12, '#ffffff', 3);
  },
  pine(c, o) {
    rr(c, -4 * o.s, 22 * o.s, 8 * o.s, 16 * o.s, 2); fillStroke(c, '#7a4a2b');
    for (let i = 0; i < 3; i++) {
      const w = (34 - i * 8) * o.s, y = (26 - i * 20) * o.s;
      tri(c, -w / 2, y, w / 2, y, 0, y - 30 * o.s); fillStroke(c, ['#2f6d4f', '#35795a', '#3f8a64'][i]);
    }
    if (o.lit) dots(c, 5, 0, -6 * o.s, 11, '#ffd166', 3.2);
    dots(c, o.detail, 0, 44 * o.s, 11, COLORWAYS[o.color], 3.4);
  },
  tree(c, o) {
    rr(c, -4.5 * o.s, 8 * o.s, 9 * o.s, 30 * o.s, 3); fillStroke(c, '#7a4a2b');
    c.fillStyle = COLORWAYS[o.color];
    circ(c, -16 * o.s, -12 * o.s, 17 * o.s); c.fill();
    circ(c, 16 * o.s, -12 * o.s, 17 * o.s); c.fill();
    circ(c, 0, -26 * o.s, 20 * o.s); c.fill();
    c.lineWidth = 2.2; c.strokeStyle = INK;
    c.beginPath(); c.arc(0, -20 * o.s, 27 * o.s, Math.PI * 0.95, Math.PI * 2.05); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.28)'; circ(c, -8 * o.s, -32 * o.s, 8 * o.s); c.fill();
    dots(c, o.detail + 2, 0, -14 * o.s, 13, '#e4572e', 3.6);
  },
  palm(c, o, t) {
    c.strokeStyle = '#8a5a33'; c.lineWidth = 7 * o.s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 38 * o.s); c.quadraticCurveTo(6 * o.s, 0, 14 * o.s, -26 * o.s); c.stroke();
    c.strokeStyle = '#3f8a4f'; c.lineWidth = 4.4 * o.s;
    for (let i = 0; i < 5; i++) {
      const a = -0.3 - i * 0.55 + Math.sin(t + o.seed + i) * 0.05;
      c.beginPath(); c.moveTo(14 * o.s, -26 * o.s);
      c.quadraticCurveTo(14 * o.s + Math.cos(a) * 26 * o.s, -26 * o.s + Math.sin(a) * 20 * o.s - 10 * o.s,
        14 * o.s + Math.cos(a) * 42 * o.s, -26 * o.s + Math.sin(a) * 26 * o.s + 8 * o.s); c.stroke();
    }
    dots(c, o.detail, 14 * o.s, -20 * o.s, 10, '#7a4a2b', 4);
  },
  cactus(c, o) {
    rr(c, -9 * o.s, -34 * o.s, 18 * o.s, 70 * o.s, 9 * o.s); fillStroke(c, '#3f8a5f');
    rr(c, -24 * o.s, -14 * o.s, 12 * o.s, 26 * o.s, 6 * o.s); fillStroke(c, '#35795a');
    rr(c, 12 * o.s, -22 * o.s, 12 * o.s, 30 * o.s, 6 * o.s); fillStroke(c, '#35795a');
    circ(c, 0, -38 * o.s, 7 * o.s); fillStroke(c, COLORWAYS[o.color]);
    dots(c, o.detail, 0, 6 * o.s, 10, '#dff2e2', 2.6);
  },
  windmill(c, o, t) {
    tri(c, -18 * o.s, 40 * o.s, 18 * o.s, 40 * o.s, 8 * o.s, -18 * o.s);
    c.lineTo(-8 * o.s, -18 * o.s); c.closePath(); fillStroke(c, '#e8dcc4');
    rr(c, -6 * o.s, 18 * o.s, 12 * o.s, 22 * o.s, 5 * o.s); fillStroke(c, '#7a4a2b');
    c.save(); c.translate(0, -22 * o.s); c.rotate(t * 0.7 + o.seed);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      rr(c, -4 * o.s, -40 * o.s, 9 * o.s, 38 * o.s, 3); fillStroke(c, COLORWAYS[o.color]);
    }
    c.restore();
    circ(c, 0, -22 * o.s, 5 * o.s); fillStroke(c, INK);
    dots(c, o.detail, 0, 2 * o.s, 11, COLORWAYS[(o.color + 2) % 8], 3);
  },
  lamp(c, o) {
    rr(c, -2.5 * o.s, -18 * o.s, 5 * o.s, 56 * o.s, 2); fillStroke(c, '#3a3450');
    if (o.lit) glow(c, 0, -28 * o.s, 44 * o.s, 'rgba(255,214,110,0.65)');
    circ(c, 0, -28 * o.s, 11 * o.s); fillStroke(c, o.lit ? '#ffd166' : '#8a93b8');
    tri(c, -14 * o.s, -36 * o.s, 14 * o.s, -36 * o.s, 0, -48 * o.s); fillStroke(c, COLORWAYS[o.color]);
    dots(c, o.detail, 0, 44 * o.s, 10, '#ffd166', 2.8);
  },
  lantern(c, o, t) {
    c.translate(0, Math.sin(t * 1.2 + o.seed) * 3);
    if (o.lit) glow(c, 0, 0, 42 * o.s, 'rgba(255,190,90,0.6)');
    c.beginPath(); c.ellipse(0, 0, 16 * o.s, 20 * o.s, 0, 0, Math.PI * 2);
    fillStroke(c, o.lit ? COLORWAYS[o.color] : '#6a6288');
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.6;
    for (const dx of [-9, 0, 9]) { c.beginPath(); c.ellipse(dx * o.s * 0.6, 0, 6 * o.s, 19 * o.s, 0, 0, Math.PI * 2); c.stroke(); }
    rr(c, -8 * o.s, -25 * o.s, 16 * o.s, 6 * o.s, 2); fillStroke(c, '#a9713f');
    rr(c, -8 * o.s, 19 * o.s, 16 * o.s, 6 * o.s, 2); fillStroke(c, '#a9713f');
    dots(c, o.detail, 0, 34 * o.s, 9, '#ffd166', 2.8);
  },
  snowman(c, o) {
    circ(c, 0, 22 * o.s, 20 * o.s); fillStroke(c, '#ffffff');
    circ(c, 0, -8 * o.s, 14 * o.s); fillStroke(c, '#ffffff');
    c.fillStyle = INK; circ(c, -5 * o.s, -12 * o.s, 2.2); c.fill(); circ(c, 5 * o.s, -12 * o.s, 2.2); c.fill();
    tri(c, 0, -8 * o.s, 15 * o.s, -5 * o.s, 0, -3 * o.s); fillStroke(c, '#f28c28');
    rr(c, -13 * o.s, -26 * o.s, 26 * o.s, 6 * o.s, 2); fillStroke(c, COLORWAYS[o.color]);
    rr(c, -8 * o.s, -40 * o.s, 16 * o.s, 15 * o.s, 2); fillStroke(c, COLORWAYS[o.color]);
    dots(c, o.detail, 0, 20 * o.s, 4, INK, 2.6);
  },
  mushroom(c, o) {
    rr(c, -8 * o.s, 2 * o.s, 16 * o.s, 26 * o.s, 6 * o.s); fillStroke(c, '#f6ead2');
    c.beginPath(); c.arc(0, 4 * o.s, 26 * o.s, Math.PI, 0); c.closePath(); fillStroke(c, COLORWAYS[o.color]);
    c.fillStyle = '#ffffff';
    circ(c, -12 * o.s, -10 * o.s, 4.4 * o.s); c.fill(); circ(c, 8 * o.s, -16 * o.s, 5.4 * o.s); c.fill();
    circ(c, 15 * o.s, -4 * o.s, 3.4 * o.s); c.fill();
    if (o.lit) glow(c, 0, -8 * o.s, 36 * o.s, 'rgba(255,180,120,0.45)');
    dots(c, o.detail, 0, 36 * o.s, 11, '#ffffff', 2.8);
  },
  flower(c, o, t) {
    c.strokeStyle = '#3f8a4f'; c.lineWidth = 3.6 * o.s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 30 * o.s); c.quadraticCurveTo(Math.sin(t * 1.6 + o.seed) * 4, 10 * o.s, 0, -6 * o.s); c.stroke();
    c.beginPath(); c.ellipse(-9 * o.s, 14 * o.s, 9 * o.s, 4.4 * o.s, -0.6, 0, Math.PI * 2); fillStroke(c, '#7fb069');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, Math.cos(a) * 11 * o.s, -14 * o.s + Math.sin(a) * 11 * o.s, 8 * o.s); fillStroke(c, COLORWAYS[o.color]);
    }
    circ(c, 0, -14 * o.s, 7 * o.s); fillStroke(c, '#ffd166');
    dots(c, o.detail, 14 * o.s, 26 * o.s, 9, COLORWAYS[(o.color + 1) % 8], 3);
  },
  cat(c, o, t) {
    const tail = Math.sin(t * 2.2 + o.seed) * 6 * o.s;
    c.strokeStyle = COLORWAYS[o.color]; c.lineWidth = 6 * o.s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(16 * o.s, 22 * o.s);
    c.quadraticCurveTo(30 * o.s, 14 * o.s, 28 * o.s + tail, -8 * o.s); c.stroke();
    c.beginPath(); c.ellipse(0, 14 * o.s, 19 * o.s, 15 * o.s, 0, 0, Math.PI * 2); fillStroke(c, COLORWAYS[o.color]);
    circ(c, -4 * o.s, -8 * o.s, 14 * o.s); fillStroke(c, COLORWAYS[o.color]);
    tri(c, -16 * o.s, -16 * o.s, -14 * o.s, -28 * o.s, -6 * o.s, -19 * o.s); fillStroke(c, COLORWAYS[o.color]);
    tri(c, 2 * o.s, -19 * o.s, 8 * o.s, -28 * o.s, 10 * o.s, -15 * o.s); fillStroke(c, COLORWAYS[o.color]);
    c.fillStyle = INK;
    if (o.lit) { circ(c, -9 * o.s, -9 * o.s, 2.4); c.fill(); circ(c, 2 * o.s, -9 * o.s, 2.4); c.fill(); }
    else {
      c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-12 * o.s, -9 * o.s); c.lineTo(-6 * o.s, -9 * o.s);
      c.moveTo(-1 * o.s, -9 * o.s); c.lineTo(5 * o.s, -9 * o.s); c.stroke();
    }
    dots(c, o.detail, 0, 16 * o.s, 9, '#ffffff', 2.8);
  },
  fence(c, o) {
    for (let i = -2; i <= 2; i++) {
      rr(c, (i * 13 - 4) * o.s, -16 * o.s, 8 * o.s, 38 * o.s, 3); fillStroke(c, o.lit ? '#c98a4f' : '#9a6a3f');
      tri(c, (i * 13 - 4) * o.s, -16 * o.s, (i * 13 + 4) * o.s, -16 * o.s, i * 13 * o.s, -24 * o.s);
      fillStroke(c, o.lit ? '#c98a4f' : '#9a6a3f');
    }
    rr(c, -32 * o.s, -6 * o.s, 64 * o.s, 6 * o.s, 2); fillStroke(c, '#8a5a33');
    rr(c, -32 * o.s, 10 * o.s, 64 * o.s, 6 * o.s, 2); fillStroke(c, '#8a5a33');
    dots(c, o.detail, 0, -32 * o.s, 12, COLORWAYS[o.color], 3.4);
  },
  pumpkin(c, o) {
    c.beginPath(); c.ellipse(0, 6 * o.s, 24 * o.s, 19 * o.s, 0, 0, Math.PI * 2); fillStroke(c, '#f28c28');
    c.strokeStyle = 'rgba(160,80,20,0.55)'; c.lineWidth = 2.2;
    for (const dx of [-13, 0, 13]) { c.beginPath(); c.ellipse(dx * o.s, 6 * o.s, 9 * o.s, 18 * o.s, 0, 0, Math.PI * 2); c.stroke(); }
    rr(c, -3 * o.s, -20 * o.s, 7 * o.s, 10 * o.s, 2); fillStroke(c, '#3f8a4f');
    if (o.lit) {
      c.fillStyle = '#ffd166';
      tri(c, -13 * o.s, 0, -5 * o.s, 0, -9 * o.s, -8 * o.s); c.fill();
      tri(c, 5 * o.s, 0, 13 * o.s, 0, 9 * o.s, -8 * o.s); c.fill();
      c.beginPath(); c.arc(0, 8 * o.s, 10 * o.s, 0.1 * Math.PI, 0.9 * Math.PI); c.lineWidth = 3.4;
      c.strokeStyle = '#ffd166'; c.stroke();
    }
    dots(c, o.detail, 0, 32 * o.s, 11, '#7fb069', 3);
  },
  fish(c, o, t) {
    c.translate(0, Math.sin(t * 2 + o.seed) * 3);
    c.beginPath(); c.ellipse(0, 0, 24 * o.s, 13 * o.s, 0, 0, Math.PI * 2); fillStroke(c, COLORWAYS[o.color]);
    tri(c, 20 * o.s, 0, 36 * o.s, -13 * o.s, 36 * o.s, 13 * o.s); fillStroke(c, COLORWAYS[(o.color + 2) % 8]);
    c.fillStyle = '#ffffff'; circ(c, -13 * o.s, -3 * o.s, 4.6 * o.s); c.fill();
    c.fillStyle = INK; circ(c, -14 * o.s, -3 * o.s, 2.4); c.fill();
    dots(c, o.detail, 4 * o.s, 0, 9, '#ffffff', 3);
  },
  bubble(c, o, t) {
    c.translate(0, Math.sin(t * 1.5 + o.seed) * 4);
    circ(c, 0, 0, 16 * o.s);
    c.fillStyle = 'rgba(190,240,255,0.35)'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke();
    circ(c, -6 * o.s, -6 * o.s, 4.4 * o.s); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
    dots(c, o.detail, 0, 24 * o.s, 10, '#c9f2ff', 2.8);
  },
  coral(c, o) {
    c.strokeStyle = COLORWAYS[o.color]; c.lineCap = 'round';
    const branch = (x, y, a, len, w) => {
      if (len < 9) { circ(c, x, y, 4.4 * o.s); fillStroke(c, COLORWAYS[(o.color + 3) % 8]); return; }
      const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len;
      c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
      branch(nx, ny, a - 0.5, len * 0.72, w * 0.75);
      branch(nx, ny, a + 0.45, len * 0.72, w * 0.75);
    };
    branch(0, 30 * o.s, -Math.PI / 2, 30 * o.s, 8 * o.s);
    dots(c, o.detail, 0, 40 * o.s, 11, '#ffd166', 3);
  },
  crystal(c, o, t) {
    if (o.lit) glow(c, 0, -6 * o.s, 44 * o.s, 'rgba(170,140,255,0.5)');
    const shard = (dx, h, w, col) => {
      c.beginPath(); c.moveTo((dx - w) * o.s, 30 * o.s); c.lineTo(dx * o.s, (30 - h) * o.s);
      c.lineTo((dx + w) * o.s, 30 * o.s); c.closePath(); fillStroke(c, col);
      c.beginPath(); c.moveTo(dx * o.s, (30 - h) * o.s); c.lineTo(dx * o.s, 30 * o.s);
      c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.8; c.stroke();
    };
    shard(-15, 44, 10, COLORWAYS[(o.color + 1) % 8]);
    shard(13, 54, 11, COLORWAYS[(o.color + 4) % 8]);
    shard(0, 72 + Math.sin(t * 2 + o.seed) * 2, 13, COLORWAYS[o.color]);
    dots(c, o.detail, 0, 42 * o.s, 11, '#e6dcff', 2.8);
  },
};

export const OBJECT_KINDS = Object.keys(PAINTERS); // 27 kinds

export function drawObject(c, o, t) {
  const painter = PAINTERS[o.kind];
  if (!painter || o.hidden) return;
  c.save();
  c.translate(o.x, o.y);
  if (o.flip) c.scale(-1, 1);
  if (o.wobble) c.rotate(Math.sin(t * 26) * 0.06 * o.wobble);
  painter(c, o, t);
  c.restore();
}
