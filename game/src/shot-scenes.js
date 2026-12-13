// Deterministic showcase scenes for screenshots (?shot=cover&seed=7): real
// game states, composed mid-action — a fight at golden hour, a dawn cast,
// a trophy landing, and the shop at lantern-light with the day's log.

import { VIEW } from './config.js';
import { speciesById } from './fish-species.js';
import { recordCatch } from './harbour-world.js';

function stockHarbour(world, catches) {
  for (const [id, kg, value] of catches) {
    recordCatch(world, { species: speciesById(id), kg, lengthCm: Math.round(18 + Math.cbrt(kg) * 24), value, trophy: kg > 4 });
  }
}

export function applyShotScene(world, shot) {
  world.mode = 'idle';
  world.coins = 342;
  world.owned = new Set(['twig', 'bamboo', 'twine', 'braid', 'worm', 'shrimp', 'spoon', 'creel']);
  world.goalRung = 4;
  if (shot === 'cover') {
    // Golden hour at the cove: a Moon Koi mid-leap on a taut line, creel
    // already holding the day's work, tension amber and climbing.
    world.hour = 17.6;
    world.spotIndex = 3;
    world.anglerX = 300;
    stockHarbour(world, [
      ['perch', 0.62, 13], ['sprat', 0.3, 5], ['bream', 1.7, 44], ['bass', 2.6, 96],
      ['roach', 0.5, 9], ['mackerel', 1.1, 30], ['koi', 3.4, 190],
    ]);
    const fish = { species: speciesById('koi'), kg: 4.85, lengthCm: 71, value: 268, trophy: true };
    world.cast = {
      stage: 'fight', fish, distance: 21, startDistance: 62, tension: 74, strain: 0.1,
      stamina: 9.5, maxStamina: 17, fishX: 918, fishY: VIEW.waterline + 30,
      runDir: 1, phase: 'surge', phaseUntil: world.time + 999, bend: 1.02,
      leapAt: world.time + 999, leaping: 0.46, reelClickAt: 0, leaning: -1,
    };
    world.mode = 'fight';
    world.banner = '';
    world.message = 'It runs for the deep water — ease off, lean left!';
    world.messageUntil = world.time + 999;
  } else if (shot === 'dawn') {
    // First light at the marsh: bobber down, a nibble teasing, reeds and mist.
    world.hour = 6.9;
    world.spotIndex = 1;
    world.anglerX = 286;
    stockHarbour(world, [['roach', 0.44, 8], ['perch', 0.71, 15]]);
    world.cast = {
      stage: 'waiting', bobberX: 884, bobberY: VIEW.waterline + 44, landX: 884,
      landY: VIEW.waterline + 44, power: 0.72, bend: 0.12, depthFrac: 0.62,
      biteAt: world.time + 999, nibbles: [], dipUntil: world.time + 999,
    };
    world.mode = 'waiting';
    world.message = 'Something is nosing the lure… wait for the plunge.';
    world.messageUntil = world.time + 999;
  } else if (shot === 'catch') {
    // The trophy card over dusk water: a Lanternfish, landed and counted.
    world.hour = 19.4;
    world.spotIndex = 3;
    world.anglerX = 300;
    stockHarbour(world, [
      ['sprat', 0.26, 4], ['eel', 0.9, 46], ['koi', 2.9, 158], ['bream', 1.9, 48],
      ['bass', 3.1, 112], ['perch', 0.8, 17], ['mackerel', 1.3, 34], ['roach', 0.55, 10],
    ]);
    recordCatch(world, { species: speciesById('lanternfish'), kg: 1.86, lengthCm: 52, value: 238, trophy: true });
    world.catchShownAt = world.time - 0.6;
    world.mode = 'caught';
  } else if (shot === 'shop') {
    // Lantern night: the shop open over the pier, creel full, day worth tallied.
    world.hour = 20.7;
    world.spotIndex = 0;
    world.anglerX = 300;
    stockHarbour(world, [
      ['perch', 0.66, 14], ['bream', 2.05, 52], ['pike', 3.8, 128],
      ['eel', 1.1, 58], ['bass', 2.2, 81], ['koi', 3.9, 214],
    ]);
    world.earnedToday = 96;
    world.mode = 'shop';
  }
  return world;
}
