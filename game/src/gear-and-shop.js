// The harbour shop: rods that cast further, lines that forgive, lures that
// tempt the rare ones, and the creel that decides when you walk back to sell.

export const RODS = [
  { id: 'twig',    name: 'Harbour Twig',      price: 0,   cast: 1,    tensionCap: 100, blurb: 'It bends. That is the whole feature list.' },
  { id: 'bamboo',  name: 'Bamboo Walker',     price: 90,  cast: 1.18, tensionCap: 112, blurb: 'Longer casts, softer hands on a surge.' },
  { id: 'carbon',  name: 'Carbon Heron',      price: 260, cast: 1.38, tensionCap: 128, blurb: 'Feather-light, reaches the deep drop-off.' },
  { id: 'lantern', name: 'Lantern Master',    price: 640, cast: 1.6,  tensionCap: 150, blurb: 'The rod the old anglers pretend not to envy.' },
];

export const LINES = [
  { id: 'twine',  name: 'Waxed Twine',     price: 0,   strainCap: 1,    blurb: 'Honest string. Snaps honestly too.' },
  { id: 'braid',  name: 'Harbour Braid',   price: 70,  strainCap: 1.5,  blurb: 'Half again the forgiveness in the red.' },
  { id: 'silk',   name: 'Ghost Silk',      price: 220, strainCap: 2.2,  blurb: 'Nearly invisible, stubbornly unbreakable.' },
  { id: 'moon',   name: 'Moonthread',      price: 520, strainCap: 3.2,  blurb: 'Spun for fish that fight like weather.' },
];

export const LURES = [
  { id: 'worm',   name: 'Garden Worm',     price: 0,   pull: 0,    biteSpeed: 1,    blurb: 'Everything eats a worm. Everything.' },
  { id: 'shrimp', name: 'Lantern Shrimp',  price: 60,  pull: 0.35, biteSpeed: 1.1,  blurb: 'Glows faintly; the curious come closer.' },
  { id: 'spoon',  name: 'Silver Spoon',    price: 170, pull: 0.7,  biteSpeed: 1.05, blurb: 'Flashes like a fleeing sprat. Predators approve.' },
  { id: 'pearl',  name: 'Moon Pearl',      price: 420, pull: 1.25, biteSpeed: 0.95, blurb: 'Slow, patient, and legends cannot ignore it.' },
];

export const EXTRAS = [
  { id: 'creel',   name: 'Deep Creel',     price: 110, blurb: 'Carry 12 fish before you must sell.', apply: (g) => { g.creelCap = 12; } },
  { id: 'lamp',    name: 'Bright Lantern', price: 150, blurb: 'A wider hook window after dark.', apply: (g) => { g.nightWindowBonus = 0.3; } },
  { id: 'boots',   name: 'Marsh Boots',    price: 200, blurb: 'Reel 20% faster, every spot, every fish.', apply: (g) => { g.reelBonus = 1.2; } },
];

export const SHOP_ROWS = [
  ...RODS.slice(1).map((r) => ({ kind: 'rod', ...r })),
  ...LINES.slice(1).map((r) => ({ kind: 'line', ...r })),
  ...LURES.slice(1).map((r) => ({ kind: 'lure', ...r })),
  ...EXTRAS.map((r) => ({ kind: 'extra', ...r })),
];

export function gearStats(owned) {
  const rod = RODS.filter((r) => owned.has(r.id)).pop() ?? RODS[0];
  const line = LINES.filter((r) => owned.has(r.id)).pop() ?? LINES[0];
  const lure = LURES.filter((r) => owned.has(r.id)).pop() ?? LURES[0];
  const g = {
    rod, line, lure,
    cast: rod.cast, tensionCap: rod.tensionCap, strainCap: line.strainCap,
    pull: lure.pull, biteSpeed: lure.biteSpeed,
    creelCap: 6, nightWindowBonus: 0, reelBonus: 1,
  };
  for (const extra of EXTRAS) if (owned.has(extra.id)) extra.apply(g);
  return g;
}

// Lures you can swap between casts with Q: owned ones only, in shop order.
export function ownedLures(owned) { return LURES.filter((l) => owned.has(l.id)); }
