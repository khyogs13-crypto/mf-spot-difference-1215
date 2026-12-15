// Scene forge: builds one procedural board from a seed. Both panels share the same
// object list; the right panel applies one "lie" override per difference. When the
// player mends a difference the override is removed (the scene visibly heals) and,
// in MENDWRECK mode, breakAnother() forges a fresh lie somewhere else — the twist.
import { makeRng } from './seeded-rng.js';
import { BIOMES, LIE_KINDS } from './twelve-biomes.js';

export const PANEL_W = 604;
export const PANEL_H = 520;

function rowSlots(count, y, rng, margin = 66) {
  const slots = [];
  for (let i = 0; i < count; i++) {
    const x = margin + (i * (PANEL_W - margin * 2)) / Math.max(1, count - 1) + rng.range(-16, 16);
    slots.push({ x, y: y + rng.range(-13, 13) });
  }
  return slots;
}

function makeObject(kind, slot, rng, row) {
  return {
    kind, x: slot.x, y: slot.y, row,
    s: row === 'mid' ? rng.range(0.95, 1.22) : rng.range(0.82, 1.08),
    color: rng.int(0, 7), flip: rng.chance(0.35), detail: rng.int(1, 3),
    lit: rng.chance(0.55), hidden: false, seed: rng.range(0, 20), wobble: 0,
  };
}

// One lie override for an object, chosen from the 8 lie kinds. Returns null when
// the chosen lie would be invisible on this object, so the forge can retry.
export function forgeLie(obj, rng, forcedKind = null) {
  const kind = forcedKind || rng.pick(LIE_KINDS);
  switch (kind) {
    case 'recolour': return { lie: kind, override: { color: (obj.color + rng.int(2, 5)) % 8 } };
    case 'vanish': return { lie: kind, override: { hidden: true } };
    case 'appear': return obj.hidden ? { lie: kind, override: { hidden: false } } : null;
    case 'flip': return { lie: kind, override: { flip: !obj.flip } };
    case 'resize': return { lie: kind, override: { s: obj.s * (rng.chance(0.5) ? 0.62 : 1.45) } };
    case 'shift': return { lie: kind, override: { x: obj.x + rng.pick([-34, 34]), y: obj.y + rng.range(-10, 10) } };
    case 'detail': return { lie: kind, override: { detail: obj.detail >= 3 ? 0 : obj.detail + 2 } };
    case 'lamplit': return { lie: kind, override: { lit: !obj.lit } };
    default: return null;
  }
}

export function forgeBoard(seed, biomeIndex, diffCount) {
  const rng = makeRng(seed);
  const biome = BIOMES[biomeIndex % BIOMES.length];
  const objects = [];
  const addRow = (kinds, y, row) => {
    const slots = rowSlots(kinds.length, y, rng);
    kinds.forEach((kind, i) => objects.push(makeObject(kind, slots[i], rng, row)));
  };
  addRow(biome.skyRow, 84, 'sky');
  addRow(biome.midRow, 272, 'mid');
  addRow(biome.groundRow, 434, 'ground');
  // Four spare hidden objects in the gaps, ready to "appear" when a mend breaks
  // something else later. They are invisible in both panels until used.
  const spares = [];
  for (let i = 0; i < 4; i++) {
    // Foreground spares sit in the gaps between ground objects, so an "appear"
    // lie always lands somewhere believable (never a boat on a hill).
    const kind = rng.pick(biome.groundRow);
    const o = makeObject(kind, { x: 118 + i * 128 + rng.range(-18, 18), y: 472 + rng.range(-6, 6) }, rng, 'spare');
    o.s *= 0.82;
    o.hidden = true;
    spares.push(objects.length);
    objects.push(o);
  }

  const diffs = [];
  const used = new Set();
  const candidates = rng.shuffle(objects.map((_, i) => i).filter((i) => !objects[i].hidden));
  const tryAdd = (minDist) => {
    for (const idx of candidates) {
      if (diffs.length >= diffCount) return;
      if (used.has(idx)) continue;
      const o = objects[idx];
      if (diffs.some((d) => Math.hypot(d.x - o.x, d.y - o.y) < minDist)) continue;
      let forged = null;
      for (let t = 0; t < 8 && !forged; t++) forged = forgeLie(o, rng);
      if (!forged) continue;
      used.add(idx);
      diffs.push({ id: diffs.length, obj: idx, lie: forged.lie, override: forged.override, x: o.x, y: o.y, r: 48, found: false, bornAt: 0 });
    }
  };
  // One spare starts the board already "appeared" in the right panel only.
  const firstSpare = spares[0];
  const spareObj = objects[firstSpare];
  used.add(firstSpare);
  diffs.push({ id: 0, obj: firstSpare, lie: 'appear', override: { hidden: false }, x: spareObj.x, y: spareObj.y, r: 48, found: false, bornAt: 0 });
  tryAdd(118); tryAdd(84); tryAdd(0);
  return { seed, biome, biomeIndex, objects, diffs, spares, rngState: rng };
}

// The twist: after a mend, break something else. Picks a fresh object far from the
// mend just made, forges a new lie on it, and returns the new difference (or null).
export function breakAnother(board, avoidX, avoidY, now) {
  const rng = board.rngState;
  const busy = new Set(board.diffs.filter((d) => !d.found).map((d) => d.obj));
  const pool = rng.shuffle(board.objects.map((_, i) => i).filter((i) => !busy.has(i)));
  for (const idx of pool) {
    const o = board.objects[idx];
    if (Math.hypot(o.x - avoidX, o.y - avoidY) < 130) continue;
    let forged = null;
    if (o.hidden) forged = forgeLie(o, rng, 'appear');
    else for (let t = 0; t < 8 && !forged; t++) forged = forgeLie(o, rng);
    if (!forged) continue;
    const diff = { id: board.diffs.length, obj: idx, lie: forged.lie, override: forged.override, x: o.x, y: o.y, r: 48, found: false, bornAt: now };
    board.diffs.push(diff);
    return diff;
  }
  return null;
}

// The object as the right panel shows it: base object plus its active lie override.
export function rightPanelObject(board, idx) {
  const base = board.objects[idx];
  const diff = board.diffs.find((d) => d.obj === idx && !d.found);
  return diff ? { ...base, ...diff.override } : base;
}
