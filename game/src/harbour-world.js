// The harbour day: clock, weather, the creel, the log book, and the purse.
// One state object every other module reads; nothing here draws a pixel.

import { DAY, ECONOMY, SPOTS, WEATHERS, phaseAt } from './config.js';
import { gearStats } from './gear-and-shop.js';

export function createHarbour(rng) {
  return {
    rng,
    mode: 'title',            // title | idle | charging | casting | waiting | bite | fight | caught | shop | log | dayend
    returnMode: 'idle',
    day: 1,
    hour: DAY.startHour + 0.4,
    weather: WEATHERS[0],
    spotIndex: 0,
    anglerX: 300,
    coins: ECONOMY.startCoins,
    owned: new Set(['twig', 'twine', 'worm']),
    lureIndex: 0,
    creel: [],                // fish caught and not yet sold
    log: [],                  // every catch today, sold or not
    records: {},              // speciesId -> best kg ever
    caughtToday: 0,
    earnedToday: 0,
    bestToday: null,
    goalRung: 0,
    message: '',
    messageUntil: 0,
    banner: '',
    bannerUntil: 0,
    time: 0,
    paused: false,
    help: false,
    muted: false,
    cast: null,               // live cast/bite/fight state, owned by casting-and-fight
    lastCatch: null,
    streak: 0,
    escapedToday: 0,
  };
}

export function spotOf(world) { return SPOTS[world.spotIndex]; }
export function phaseOf(world) { return phaseAt(world.hour); }
export function gearOf(world) {
  const gear = gearStats(world.owned);
  // Q cycles the equipped lure down from the best owned; the choice is real:
  // biteTable and bite speed read gear.pull / gear.biteSpeed from here.
  if (world.lureOverride && world.owned.has(world.lureOverride.id)) {
    gear.lure = world.lureOverride;
    gear.pull = world.lureOverride.pull;
    gear.biteSpeed = world.lureOverride.biteSpeed;
  }
  return gear;
}
export function goalOf(world) { return DAY.goalLadder[Math.min(world.goalRung, DAY.goalLadder.length - 1)]; }
export function creelValue(world) { return world.creel.reduce((sum, f) => sum + f.value, 0); }
export function dayWorth(world) { return world.earnedToday + creelValue(world); }

export function say(world, text, seconds = 3.2) {
  world.message = text;
  world.messageUntil = world.time + seconds;
}

export function announce(world, text, seconds = 2.4) {
  world.banner = text;
  world.bannerUntil = world.time + seconds;
}

export function clockLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Advance the harbour clock; returns 'dayend' when the lanterns go out.
export function tickClock(world, dt) {
  if (world.mode === 'title' || world.mode === 'dayend') return null;
  const before = phaseOf(world).id;
  world.hour += dt / DAY.secondsPerHour;
  if (world.hour >= DAY.endHour) {
    world.hour = DAY.endHour;
    return 'dayend';
  }
  const after = phaseOf(world).id;
  if (after !== before) {
    world.weather = world.rng.weighted(WEATHERS);
    announce(world, `${phaseOf(world).name} · ${world.weather.name}`);
  }
  return null;
}

export function recordCatch(world, fish) {
  const entry = {
    ...fish,
    spot: spotOf(world).name,
    at: clockLabel(world.hour),
    phase: phaseOf(world).name,
  };
  const previousBest = world.records[fish.species.id] ?? 0;
  entry.record = fish.kg > previousBest && previousBest > 0;
  if (fish.kg > previousBest) world.records[fish.species.id] = fish.kg;
  if (entry.record) entry.value = Math.round(entry.value * ECONOMY.recordBonus);
  world.creel.push(entry);
  world.log.push(entry);
  world.caughtToday += 1;
  world.streak += 1;
  if (!world.bestToday || entry.value > world.bestToday.value) world.bestToday = entry;
  world.lastCatch = entry;
  return entry;
}

export function sellCreel(world) {
  const total = creelValue(world);
  world.coins += total;
  world.earnedToday += total;
  const count = world.creel.length;
  world.creel = [];
  return { total, count };
}

export function startNextDay(world) {
  const metGoal = dayWorth(world) >= goalOf(world);
  if (metGoal && world.goalRung < DAY.goalLadder.length - 1) world.goalRung += 1;
  world.day += 1;
  world.hour = DAY.startHour + 0.4;
  world.caughtToday = 0;
  world.earnedToday = 0;
  world.bestToday = null;
  world.log = [];
  world.streak = 0;
  world.escapedToday = 0;
  world.weather = world.rng.weighted(WEATHERS);
  world.cast = null;
  world.mode = 'idle';
  return metGoal;
}
