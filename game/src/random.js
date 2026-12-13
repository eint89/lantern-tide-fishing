// Deterministic seeded randomness: the same seed always deals the same harbour day,
// so a screenshot scene and a replayed day agree fish for fish.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    range(lo, hi) { return lo + next() * (hi - lo); },
    int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    chance(p) { return next() < p; },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    // Weighted pick over rows shaped { weight, ... }; returns the row itself.
    weighted(rows) {
      let total = 0;
      for (const row of rows) total += Math.max(0, row.weight);
      let roll = next() * total;
      for (const row of rows) {
        roll -= Math.max(0, row.weight);
        if (roll <= 0) return row;
      }
      return rows[rows.length - 1];
    },
    // A bell-ish 0..1 value for weights and lengths: most fish are ordinary,
    // a few are the story you tell at the shop.
    bell() { return (next() + next() + next()) / 3; },
  };
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function smoothstep(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
export function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
export function easeOutBack(t) {
  const c = 1.70158;
  t = clamp(t, 0, 1) - 1;
  return 1 + (c + 1) * t * t * t + c * t * t;
}
