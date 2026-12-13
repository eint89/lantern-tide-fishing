// The heart of Lantern Tide: charge and loose the cast, read the nibbles,
// strike on the plunge, then work a living fish to the pier — reeling through
// its rests, easing through its surges, leaning against its runs.

import { FIGHT, VIEW } from './config.js';
import { rollFish } from './fish-species.js';
import { clamp } from './random.js';
import { gearOf, phaseOf, spotOf } from './harbour-world.js';

export function rodTip(world) {
  const bend = world.cast?.bend ?? 0;
  return { x: world.anglerX + 86 - bend * 26, y: VIEW.pierY - 128 + bend * 34 };
}

export function beginCharge(world) {
  world.cast = { stage: 'charging', power: 0, dir: 1, bend: 0 };
  world.mode = 'charging';
}

export function tickCharge(world, dt) {
  const cast = world.cast;
  cast.power += cast.dir * dt * 1.15;
  if (cast.power >= 1) { cast.power = 1; cast.dir = -1; }
  if (cast.power <= 0) { cast.power = 0; cast.dir = 1; }
  cast.bend = cast.power * 0.55;
}

// Loose the cast: power and gear decide how far the bobber flies, and the
// landing distance becomes the depth the lure fishes at.
export function looseCast(world) {
  const gear = gearOf(world);
  const spot = spotOf(world);
  const power = world.cast.power;
  const reach = (0.28 + power * 0.72) * gear.cast * (1 + spot.castBonus);
  const landX = clamp(world.anglerX + 180 + reach * 640, 420, VIEW.width - 46);
  world.cast = {
    stage: 'flying', t: 0, dur: 0.55 + power * 0.5,
    fromX: rodTip(world).x, fromY: rodTip(world).y,
    landX, landY: VIEW.waterline + 14 + power * 66,
    bobberX: rodTip(world).x, bobberY: rodTip(world).y,
    power, bend: 0.15,
    depthFrac: clamp((landX - 420) / (VIEW.width - 466), 0, 1),
  };
  world.mode = 'casting';
  return world.cast;
}

function scheduleBite(world) {
  const gear = gearOf(world);
  const spot = spotOf(world);
  const depthMatch = 1 - Math.abs(world.cast.depthFrac - spot.depth / 14);
  const wait = world.rng.range(2.2, 6.5)
    / (world.weather.biteSpeed * gear.biteSpeed * (0.65 + depthMatch * 0.6));
  world.cast.biteAt = world.time + wait;
  world.cast.nibbles = [];
  const nibbleCount = world.rng.int(0, 3);
  for (let i = 0; i < nibbleCount; i++) {
    world.cast.nibbles.push(world.time + wait * world.rng.range(0.35, 0.92));
  }
  world.cast.nibbles.sort((a, b) => a - b);
}

// Returns events the main loop turns into splashes, sounds and messages.
export function tickCast(world, dt) {
  const cast = world.cast;
  const events = [];
  if (!cast) return events;
  if (cast.stage === 'flying') {
    cast.t += dt / cast.dur;
    const t = clamp(cast.t, 0, 1);
    cast.bobberX = cast.fromX + (cast.landX - cast.fromX) * t;
    cast.bobberY = cast.fromY + (cast.landY - cast.fromY) * t - Math.sin(t * Math.PI) * (120 + cast.power * 130);
    cast.bend = Math.max(0, cast.bend - dt * 0.8);
    if (cast.t >= 1) {
      cast.stage = 'waiting';
      cast.bobberY = cast.landY;
      world.mode = 'waiting';
      scheduleBite(world);
      events.push({ type: 'splash', x: cast.landX, y: cast.landY, strength: 0.35 });
    }
  } else if (cast.stage === 'waiting') {
    cast.bobberY = cast.landY + Math.sin(world.time * 2.1) * 2.4;
    while (cast.nibbles.length && world.time >= cast.nibbles[0]) {
      cast.nibbles.shift();
      cast.dipUntil = world.time + 0.34;
      events.push({ type: 'nibble', x: cast.bobberX, y: cast.landY });
    }
    if (world.time >= cast.biteAt) {
      const gear = gearOf(world);
      cast.fish = rollFish(world.rng, spotOf(world).id, phaseOf(world).id, cast.depthFrac, gear.pull);
      cast.stage = 'bite';
      world.mode = 'bite';
      const nightBonus = phaseOf(world).lantern > 0.6 ? gear.nightWindowBonus : 0;
      cast.hookDeadline = world.time + FIGHT.hookWindowBase
        + FIGHT.hookWindowPerRarity * (cast.fish.species.rarity - 1) + nightBonus;
      events.push({ type: 'bite', x: cast.bobberX, y: cast.landY, fish: cast.fish });
    }
  } else if (cast.stage === 'bite') {
    cast.bobberY = cast.landY + 13 + Math.sin(world.time * 26) * 3;
    if (world.time > cast.hookDeadline) {
      events.push({ type: 'stolen', fish: cast.fish });
      world.cast = null;
      world.mode = 'idle';
      world.streak = 0;
    }
  }
  return events;
}

// Strike too early and you spook whatever was nosing the lure; strike on the
// plunge and the fight begins.
export function strike(world) {
  const cast = world.cast;
  if (!cast) return null;
  if (cast.stage === 'waiting') {
    world.cast = null;
    world.mode = 'idle';
    world.streak = 0;
    return { type: 'spooked' };
  }
  if (cast.stage !== 'bite') return null;
  const fish = cast.fish;
  const gear = gearOf(world);
  world.cast = {
    stage: 'fight',
    fish,
    distance: 34 + cast.depthFrac * 46,      // metres of line out
    startDistance: 34 + cast.depthFrac * 46,
    tension: 26,
    strain: 0,
    stamina: fish.species.fight.stamina * (0.7 + fish.kg / (fish.species.kg[1] + 1)),
    maxStamina: fish.species.fight.stamina,
    fishX: cast.bobberX,
    fishY: cast.landY + 30,
    runDir: world.rng.chance(0.5) ? -1 : 1,
    phase: 'surge',                            // surge | rest | feint
    phaseUntil: world.time + world.rng.range(0.9, 1.7),
    bend: 0.7,
    leapAt: world.time + world.rng.range(1.2, 2.6),
    leaping: 0,
    reelClickAt: 0,
  };
  world.cast.maxStamina = world.cast.stamina;
  world.mode = 'fight';
  void gear;
  return { type: 'hooked', fish };
}

function nextFightPhase(world) {
  const cast = world.cast;
  const { cunning } = cast.fish.species.fight;
  const tired = 1 - cast.stamina / cast.maxStamina;
  if (cast.phase === 'surge') {
    // A cunning fish feints: it rests just long enough to invite the reel,
    // then runs again while your hand is committed.
    cast.phase = world.rng.chance(cunning * (1 - tired * 0.6)) ? 'feint' : 'rest';
    cast.phaseUntil = world.time + (cast.phase === 'feint' ? world.rng.range(0.45, 0.8) : world.rng.range(1.1, 2.1) * (0.7 + tired));
  } else {
    cast.phase = 'surge';
    cast.runDir = world.rng.chance(0.62) ? -cast.runDir : cast.runDir;
    cast.phaseUntil = world.time + world.rng.range(0.8, 1.6) * (1 - tired * 0.45);
    return { type: 'surge', dir: cast.runDir };
  }
  return null;
}

// One frame of the fight. Holding the reel gains line and builds tension;
// tension in the red strains the line toward snapping. Leaning against the
// run (A/D or mouse side) bleeds tension off. Stamina is the fish's clock.
export function tickFight(world, dt, input) {
  const cast = world.cast;
  const events = [];
  if (!cast || cast.stage !== 'fight') return events;
  const gear = gearOf(world);
  const fight = cast.fish.species.fight;
  const tired = 1 - cast.stamina / cast.maxStamina;

  if (world.time >= cast.phaseUntil) {
    const ev = nextFightPhase(world);
    if (ev) events.push(ev);
  }
  const surging = cast.phase === 'surge';
  const reeling = input.reel;

  if (reeling) {
    const gain = FIGHT.reelRate * gear.reelBonus * (surging ? 0.22 : 1) * (0.55 + tired * 0.7);
    cast.distance -= gain * dt;
    cast.tension += (surging ? FIGHT.surgeTension * fight.surge : FIGHT.restTension) * dt;
    cast.stamina -= dt * (surging ? 0.55 : 1.25);
    if (world.time >= cast.reelClickAt) {
      cast.reelClickAt = world.time + 0.09;
      events.push({ type: 'reelClick' });
    }
  } else {
    cast.tension -= FIGHT.tensionCooling * dt;
    if (surging) cast.distance += 7.5 * fight.surge * (1 - tired * 0.6) * dt;
    cast.stamina -= dt * 0.22;
  }

  // Lean against the run: correct side relieves the line, wrong side loads it.
  if (input.lean !== 0) {
    const correct = input.lean === -cast.runDir;
    cast.tension += (correct ? -FIGHT.leanRelief : FIGHT.leanRelief * 0.8) * dt;
    cast.leaning = input.lean;
  } else cast.leaning = 0;

  cast.tension = clamp(cast.tension, 0, gear.tensionCap + 40);
  const redAt = gear.tensionCap * 0.78;
  if (cast.tension > redAt) {
    cast.strain += FIGHT.strainRate * ((cast.tension - redAt) / (gear.tensionCap - redAt)) * dt;
  } else {
    cast.strain = Math.max(0, cast.strain - FIGHT.strainRecovery * dt);
  }

  // The fish itself: it runs, wallows, and sometimes throws itself clear.
  const surfaceY = VIEW.waterline + 26 + cast.distance * 0.55;
  cast.fishX += cast.runDir * (surging ? 130 : 34) * dt;
  cast.fishX = clamp(cast.fishX, world.anglerX + 130, VIEW.width - 60);
  if (cast.fishX <= world.anglerX + 132 || cast.fishX >= VIEW.width - 62) cast.runDir *= -1;
  cast.fishY += (surfaceY - cast.fishY) * dt * 2.2;
  cast.bend = clamp(0.25 + cast.tension / gear.tensionCap * 0.95, 0.2, 1.25);

  if (world.time >= cast.leapAt && cast.leaping <= 0) {
    cast.leaping = 0.85;
    cast.leapAt = world.time + world.rng.range(2.4, 4.6);
    events.push({ type: 'leap', x: cast.fishX, y: VIEW.waterline + 18 });
  }
  if (cast.leaping > 0) cast.leaping -= dt;
  if (surging && world.rng.chance(dt * 7)) {
    events.push({ type: 'splash', x: cast.fishX, y: VIEW.waterline + 16, strength: 0.5 });
  }

  if (cast.strain >= gear.strainCap) {
    events.push({ type: 'snapped', fish: cast.fish });
    world.cast = null;
    world.mode = 'idle';
    world.streak = 0;
    world.escapedToday += 1;
    return events;
  }
  if (cast.distance <= 0 || cast.stamina <= 0) {
    events.push({ type: 'landed', fish: cast.fish });
    return events;
  }
  if (cast.distance > cast.startDistance + 55) {
    events.push({ type: 'escaped', fish: cast.fish });
    world.cast = null;
    world.mode = 'idle';
    world.streak = 0;
    world.escapedToday += 1;
  }
  return events;
}

export function cancelCast(world) {
  world.cast = null;
  if (world.mode !== 'shop' && world.mode !== 'log') world.mode = 'idle';
}
