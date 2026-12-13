// The fourteen fish of the harbour. Each species knows where it lives, when it
// feeds, how it fights, what it is worth, and how the painter should draw it.

export const RARITY = [
  { stars: 1, name: 'Common',    color: '#b8c9d4' },
  { stars: 2, name: 'Uncommon',  color: '#8fd0a0' },
  { stars: 3, name: 'Rare',      color: '#7db8e8' },
  { stars: 4, name: 'Epic',      color: '#c9a0e8' },
  { stars: 5, name: 'Legendary', color: '#f2c14e' },
];

// shape: round | long | flat | eel | koi | ray — the body plan paint-fish.js draws.
// spots / phases: affinity multipliers (missing means "barely ever").
// fight: stamina (seconds of pressure), surge (how hard it runs), cunning (fake rests).
export const SPECIES = [
  { id: 'sprat', name: 'Lantern Sprat', rarity: 1, shape: 'long', kg: [0.08, 0.4], coinsPerKg: 14,
    spots: { pier: 10, marsh: 4, rocks: 2, cove: 5 }, phases: { dawn: 3, morning: 3, noon: 2, golden: 3, dusk: 4, night: 5 },
    fight: { stamina: 4, surge: 0.5, cunning: 0.05 }, depth: [0.1, 0.4],
    palette: { back: '#7d99ad', belly: '#e8eef0', fin: '#c9d8de', mark: '#f2b879' },
    note: 'Gathers under the pier lanterns like sparks that learned to swim.' },
  { id: 'perch', name: 'Harbour Perch', rarity: 1, shape: 'round', kg: [0.2, 0.9], coinsPerKg: 18,
    spots: { pier: 9, marsh: 6, rocks: 4, cove: 4 }, phases: { dawn: 3, morning: 4, noon: 3, golden: 3, dusk: 2, night: 1 },
    fight: { stamina: 6, surge: 0.7, cunning: 0.1 }, depth: [0.2, 0.55],
    palette: { back: '#5e7d4f', belly: '#e6e3c8', fin: '#d98a4e', mark: '#33482c' },
    note: 'Striped, stubborn, and always first to find a dropped sandwich.' },
  { id: 'roach', name: 'Silver Roach', rarity: 1, shape: 'long', kg: [0.15, 0.7], coinsPerKg: 15,
    spots: { pier: 7, marsh: 9, rocks: 2, cove: 5 }, phases: { dawn: 4, morning: 3, noon: 2, golden: 4, dusk: 3, night: 1 },
    fight: { stamina: 5, surge: 0.6, cunning: 0.12 }, depth: [0.15, 0.5],
    palette: { back: '#8fa8b5', belly: '#f0f2ee', fin: '#d96a5e', mark: '#5e7d8c' },
    note: 'Flashes silver when it turns; the marsh is full of turning.' },
  { id: 'bream', name: 'Amber Bream', rarity: 2, shape: 'flat', kg: [0.5, 2.2], coinsPerKg: 22,
    spots: { pier: 5, marsh: 8, rocks: 3, cove: 4 }, phases: { dawn: 3, morning: 2, noon: 2, golden: 5, dusk: 4, night: 2 },
    fight: { stamina: 9, surge: 0.8, cunning: 0.15 }, depth: [0.4, 0.75],
    palette: { back: '#a87d4a', belly: '#eed9a8', fin: '#8c6238', mark: '#6e4a26' },
    note: 'A slow bronze disc that pulls like it is towing the marsh behind it.' },
  { id: 'pike', name: 'Reed Pike', rarity: 3, shape: 'long', kg: [1.2, 5.5], coinsPerKg: 30,
    spots: { pier: 1, marsh: 9, rocks: 3, cove: 2 }, phases: { dawn: 5, morning: 3, noon: 1, golden: 4, dusk: 3, night: 1 },
    fight: { stamina: 13, surge: 1.5, cunning: 0.3 }, depth: [0.3, 0.7],
    palette: { back: '#4a6e46', belly: '#dfe6c4', fin: '#7d9c5e', mark: '#e8e8b0' },
    note: 'An ambush with fins. The first run is the one that snaps lines.' },
  { id: 'catfish', name: 'Mudwhisker Catfish', rarity: 3, shape: 'round', kg: [1.5, 7], coinsPerKg: 26,
    spots: { pier: 2, marsh: 8, rocks: 4, cove: 3 }, phases: { dawn: 2, morning: 1, noon: 1, golden: 3, dusk: 5, night: 6 },
    fight: { stamina: 16, surge: 1.1, cunning: 0.2 }, depth: [0.6, 1],
    palette: { back: '#4e5568', belly: '#c4c9d4', fin: '#6e768c', mark: '#2e3444' },
    note: 'Whiskers first, questions later. It owns the marsh floor after dark.' },
  { id: 'eel', name: 'Glass Eel', rarity: 3, shape: 'eel', kg: [0.3, 1.4], coinsPerKg: 44,
    spots: { pier: 3, marsh: 7, rocks: 2, cove: 6 }, phases: { dawn: 1, morning: 1, noon: 1, golden: 2, dusk: 5, night: 7 },
    fight: { stamina: 10, surge: 1.2, cunning: 0.45 }, depth: [0.5, 0.9],
    palette: { back: '#9fd8d4', belly: '#eefaf6', fin: '#c9ecec', mark: '#5ea8a4' },
    note: 'Nearly transparent, entirely uncooperative. Worth a small fortune.' },
  { id: 'mackerel', name: 'Storm Mackerel', rarity: 2, shape: 'long', kg: [0.4, 1.6], coinsPerKg: 24,
    spots: { pier: 4, marsh: 1, rocks: 9, cove: 4 }, phases: { dawn: 4, morning: 5, noon: 4, golden: 3, dusk: 2, night: 1 },
    fight: { stamina: 9, surge: 1.4, cunning: 0.18 }, depth: [0.2, 0.6],
    palette: { back: '#2e6e8c', belly: '#eef2f0', fin: '#7db8c9', mark: '#173e52' },
    note: 'Runs in bright schools off the point and fights above its weight.' },
  { id: 'bass', name: 'Breakwater Bass', rarity: 3, shape: 'round', kg: [0.9, 4.2], coinsPerKg: 34,
    spots: { pier: 2, marsh: 1, rocks: 9, cove: 4 }, phases: { dawn: 5, morning: 3, noon: 2, golden: 5, dusk: 4, night: 2 },
    fight: { stamina: 14, surge: 1.6, cunning: 0.28 }, depth: [0.35, 0.8],
    palette: { back: '#46685e', belly: '#e2ead8', fin: '#7d9c8a', mark: '#22382f' },
    note: 'Lives in the white water and treats your lure as a personal insult.' },
  { id: 'ray', name: 'Harbour Ray', rarity: 4, shape: 'ray', kg: [3, 11], coinsPerKg: 30,
    spots: { pier: 1, marsh: 2, rocks: 6, cove: 5 }, phases: { dawn: 2, morning: 2, noon: 3, golden: 3, dusk: 4, night: 4 },
    fight: { stamina: 20, surge: 1.3, cunning: 0.22 }, depth: [0.7, 1],
    palette: { back: '#6e7d94', belly: '#e8ecf2', fin: '#94a6bd', mark: '#c9d4e2' },
    note: 'A flying carpet that would rather stay on the harbour floor, thanks.' },
  { id: 'koi', name: 'Moon Koi', rarity: 4, shape: 'koi', kg: [1.8, 6.5], coinsPerKg: 52,
    spots: { pier: 2, marsh: 3, rocks: 1, cove: 9 }, phases: { dawn: 2, morning: 1, noon: 1, golden: 3, dusk: 6, night: 8 },
    fight: { stamina: 17, surge: 1.45, cunning: 0.4 }, depth: [0.3, 0.7],
    palette: { back: '#eef0f4', belly: '#ffffff', fin: '#f2d8d8', mark: '#d94e3e' },
    note: 'White as a held breath, with one red seal-stamp of a spot.' },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 4, shape: 'long', kg: [6, 18], coinsPerKg: 38,
    spots: { pier: 1, marsh: 3, rocks: 8, cove: 3 }, phases: { dawn: 3, morning: 2, noon: 2, golden: 3, dusk: 4, night: 4 },
    fight: { stamina: 26, surge: 1.7, cunning: 0.25 }, depth: [0.75, 1],
    palette: { back: '#5a5e66', belly: '#d8d4c4', fin: '#8a8e94', mark: '#33373e' },
    note: 'Older than the pier, armoured like a roof, patient as geology.' },
  { id: 'lanternfish', name: 'Lanternfish', rarity: 5, shape: 'round', kg: [0.6, 2.4], coinsPerKg: 120,
    spots: { pier: 3, marsh: 1, rocks: 2, cove: 7 }, phases: { dawn: 1, morning: 1, noon: 1, golden: 2, dusk: 5, night: 9 },
    fight: { stamina: 15, surge: 1.8, cunning: 0.55 }, depth: [0.55, 0.95],
    palette: { back: '#2a3a5e', belly: '#8fa8d4', fin: '#4a6ea8', mark: '#ffd76e' },
    note: 'Carries its own light into the dark water. The shop pays like it means it.' },
  { id: 'golden', name: 'The Gilded Carp', rarity: 5, shape: 'koi', kg: [4, 12], coinsPerKg: 95,
    spots: { pier: 1, marsh: 2, rocks: 2, cove: 5 }, phases: { dawn: 4, morning: 1, noon: 1, golden: 6, dusk: 4, night: 2 },
    fight: { stamina: 24, surge: 1.9, cunning: 0.5 }, depth: [0.45, 0.85],
    palette: { back: '#d9a03e', belly: '#f7e3ae', fin: '#eec96e', mark: '#a86e1e' },
    note: 'One per harbour, the old anglers say. Scales like minted coins.' },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }

// What is actually down there: spot and phase affinities, the depth your bobber
// settled at, your lure's pull, and a rarity damper so legends stay legends.
export function biteTable(spotId, phaseId, depthFrac, lurePull) {
  const rows = [];
  for (const sp of SPECIES) {
    const spotW = sp.spots[spotId] ?? 0.4;
    const phaseW = sp.phases[phaseId] ?? 0.5;
    const mid = (sp.depth[0] + sp.depth[1]) / 2;
    const depthFit = Math.max(0.12, 1 - Math.abs(depthFrac - mid) * 1.7);
    const rarityDamp = Math.pow(0.42, sp.rarity - 1);
    const lureBoost = 1 + lurePull * (sp.rarity - 1) * 0.55;
    rows.push({ species: sp, weight: spotW * phaseW * depthFit * rarityDamp * lureBoost });
  }
  return rows;
}

export function rollFish(rng, spotId, phaseId, depthFrac, lurePull) {
  const { species } = rng.weighted(biteTable(spotId, phaseId, depthFrac, lurePull));
  const t = rng.bell();
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * Math.pow(t, 1.35);
  const lengthCm = Math.round(9 + Math.cbrt(kg) * 26 + rng.range(-2, 2));
  const value = Math.max(1, Math.round(kg * species.coinsPerKg * (0.85 + t * 0.5)));
  return { species, kg, lengthCm, value, trophy: t > 0.9 };
}
