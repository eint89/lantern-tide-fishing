// Lantern Tide — the harbour loop. Wires input to the cast-and-fight rules,
// paints sky, shore, water, pier, fish and interface in order, and keeps
// the day's clock, weather and purse honest.

import { PHASES, SPOTS, VIEW } from './config.js';
import { SPECIES } from './fish-species.js';
import { SHOP_ROWS, ownedLures } from './gear-and-shop.js';
import {
  announce, createHarbour, gearOf, phaseOf, recordCatch, say, sellCreel,
  spotOf, startNextDay, tickClock,
} from './harbour-world.js';
import {
  beginCharge, cancelCast, looseCast, strike, tickCast, tickCharge, tickFight,
} from './casting-and-fight.js';
import {
  burst, createParticles, drawGulls, drawParticles, ripple, seedAmbient,
  splash, tickParticles,
} from './particles-and-weather.js';
import { createSound, sfx, wakeSound } from './sound-synth.js';
import { createInput } from './input-controls.js';
import { blendedPhase, drawBoat, drawPier, drawShore, drawSky, drawWater } from './paint-scenery.js';
import { drawFish } from './paint-fish.js';
import {
  drawAngler, drawBannerAndMessage, drawCatchCard, drawDayEnd, drawFightMeters,
  drawHelp, drawHud, drawLineAndBobber, drawLogBook, drawPowerMeter, drawShop,
  drawTitle,
} from './paint-interface.js';
import { applyShotScene } from './shot-scenes.js';
import { clamp, makeRng } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 20261213) || 20261213;
const shot = params.get('shot');
const rng = makeRng(seed);
const world = createHarbour(rng);
const particles = createParticles();
seedAmbient(particles, rng);
const sound = createSound();
const input = createInput(canvas);
let shopSelected = -1;

// Ambient shadow-fish cruising under the surface, so the water is never empty.
const cruisers = Array.from({ length: 9 }, (_, i) => ({
  species: SPECIES[(i * 3 + 1) % SPECIES.length],
  x: rng.range(480, 1240),
  y: VIEW.waterline + rng.range(52, 240),
  dir: rng.chance(0.5) ? -1 : 1,
  speed: rng.range(14, 34),
  len: rng.range(46, 96),
  phase: rng.range(0, 6.28),
}));

if (shot) {
  world.time = 40;
  applyShotScene(world, shot);
  // Settle the scene so particles, ripples and light are already alive.
  for (let i = 0; i < 90; i++) tickParticles(particles, 1 / 30, world.weather.id, rng);
  if (shot === 'cover') {
    splash(particles, 918, VIEW.waterline + 16, 0.95, rng);
    ripple(particles, 918, VIEW.waterline + 18, 86);
    ripple(particles, 860, VIEW.waterline + 30, 52);
  }
  if (shot === 'dawn') {
    ripple(particles, 884, VIEW.waterline + 46, 58);
    ripple(particles, 884, VIEW.waterline + 46, 30);
  }
}

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.round((innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.round((innerHeight - VIEW.height * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'splash') splash(particles, ev.x, ev.y, ev.strength, rng);
    else if (ev.type === 'nibble') {
      ripple(particles, ev.x, ev.y, 30);
      sfx.nibble(sound);
    } else if (ev.type === 'bite') {
      splash(particles, ev.x, ev.y, 0.55, rng);
      sfx.bite(sound);
      status.textContent = 'A fish is biting. Strike now.';
    } else if (ev.type === 'stolen') {
      say(world, `Too slow — the ${ev.fish.species.name} stole the bait.`);
      sfx.escape(sound);
    } else if (ev.type === 'spooked') {
      say(world, 'Struck at a nibble — whatever it was, it is gone.');
      splash(particles, world.anglerX + 420, VIEW.waterline + 40, 0.3, rng);
    } else if (ev.type === 'hooked') {
      sfx.hook(sound);
      announce(world, `HOOKED! ${ev.fish.species.name}`);
      status.textContent = `Hooked a ${ev.fish.species.name}. Reel through its rests.`;
    } else if (ev.type === 'surge') {
      sfx.surge(sound);
    } else if (ev.type === 'reelClick') {
      sfx.reelClick(sound);
    } else if (ev.type === 'leap') {
      splash(particles, ev.x, ev.y, 0.8, rng);
    } else if (ev.type === 'snapped') {
      sfx.snap(sound);
      say(world, `The line snapped! The ${ev.fish.species.name} keeps the lure. Ease off in the red.`, 4.2);
      world.cast = null;
      world.mode = 'idle';
    } else if (ev.type === 'escaped') {
      sfx.escape(sound);
      say(world, `It ran too far and shook the hook — the ${ev.fish.species.name} is gone.`);
    } else if (ev.type === 'landed') {
      const entry = recordCatch(world, ev.fish);
      world.cast = null;
      world.mode = 'caught';
      world.catchShownAt = world.time;
      sfx.catchFanfare(sound, entry.species.rarity);
      splash(particles, world.anglerX + 150, VIEW.waterline + 22, 0.9, rng);
      burst(particles, VIEW.width / 2, 300, entry.species.palette.mark, rng, 34);
      status.textContent = `Caught a ${entry.species.name}, ${entry.kg.toFixed(2)} kilograms, worth ${entry.value} coins.`;
      if (world.creel.length >= gearOf(world).creelCap) {
        say(world, 'Creel is full — B to sell at the shop.', 4);
      }
    }
  }
}

function buyRow(row) {
  if (world.owned.has(row.id)) { say(world, `${row.name} is already yours.`); return; }
  if (world.coins < row.price) { say(world, `Not enough coins for ${row.name} (${row.price}c). Sell fish first.`); return; }
  world.coins -= row.price;
  world.owned.add(row.id);
  sfx.buy(sound);
  say(world, `${row.name} is yours. ${row.blurb}`, 4);
}

function sellAll() {
  if (!world.creel.length) { say(world, 'The creel is empty.'); return; }
  const { total, count } = sellCreel(world);
  sfx.coin(sound);
  say(world, `Sold ${count} fish for ${total} coins. The harbour provides.`, 4);
}

function handleKeys(keys) {
  for (const key of keys) {
    if (key === 'm') { world.muted = !world.muted; sound.muted = world.muted; say(world, world.muted ? 'Muted.' : 'Sound on.'); }
    if (key === 'p' && world.mode !== 'title') { world.paused = !world.paused; say(world, world.paused ? 'Paused.' : 'Back to the water.'); }
    if (key === 'h') world.help = !world.help;
    if (key === 'escape') {
      if (world.help) world.help = false;
      else if (world.mode === 'shop' || world.mode === 'log') world.mode = 'idle';
      else if (world.cast) { cancelCast(world); say(world, 'Reeled in. Cast again when ready.'); }
    }
    if (['1', '2', '3', '4'].includes(key) && ['idle', 'caught'].includes(world.mode)) {
      world.spotIndex = Number(key) - 1;
      world.mode = 'idle';
      announce(world, spotOf(world).name);
      say(world, spotOf(world).blurb, 4.2);
    }
    if (key === 'q' && ['idle', 'caught', 'waiting'].includes(world.mode)) {
      const lures = ownedLures(world.owned);
      world.lureIndex = (world.lureIndex + 1) % lures.length;
      const chosen = lures[world.lureIndex];
      world.lureOverride = chosen;
      say(world, `Lure: ${chosen.name} — ${chosen.blurb}`, 3.6);
    }
    if (key === 'b' && ['idle', 'caught', 'log'].includes(world.mode)) {
      world.mode = 'shop';
      shopSelected = -1;
    } else if (key === 'b' && world.mode === 'shop') world.mode = 'idle';
    if (key === 'l' && ['idle', 'caught', 'shop'].includes(world.mode)) world.mode = 'log';
    else if (key === 'l' && world.mode === 'log') world.mode = 'idle';
    if (world.mode === 'shop') {
      if (key === 'arrowdown' || key === 's') shopSelected = Math.min(SHOP_ROWS.length - 1, shopSelected + 2);
      if (key === 'arrowup' || key === 'w') shopSelected = Math.max(-1, shopSelected - 2);
      if (key === 'arrowright' || key === 'd') shopSelected = Math.min(SHOP_ROWS.length - 1, shopSelected + 1);
      if (key === 'arrowleft' || key === 'a') shopSelected = Math.max(-1, shopSelected - 1);
    }
  }
}

function handleClick(click) {
  if (!click) return;
  // Spot tabs.
  if (click.y > VIEW.height - 56 && click.x < 800 && ['idle', 'caught'].includes(world.mode)) {
    const index = Math.floor((click.x - 16) / 196);
    if (index >= 0 && index < SPOTS.length) {
      world.spotIndex = index;
      world.mode = 'idle';
      announce(world, spotOf(world).name);
      say(world, spotOf(world).blurb, 4.2);
      return;
    }
  }
  if (world.mode === 'shop') {
    const w = 880, x = VIEW.width / 2 - w / 2, y = 92;
    if (click.y > y + 92 && click.y < y + 138 && click.x > x + 30 && click.x < x + w - 30) { sellAll(); return; }
    SHOP_ROWS.forEach((row, i) => {
      const col = i % 2, r = Math.floor(i / 2);
      const rx = x + 30 + col * ((w - 60) / 2 + 8);
      const ry = y + 148 + r * 60;
      const rw = (w - 76) / 2;
      if (click.x >= rx && click.x <= rx + rw && click.y >= ry && click.y <= ry + 54) {
        shopSelected = i;
        buyRow(row);
      }
    });
  }
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  const keys = input.takeKeys();
  const pressed = input.takePress();
  const click = input.takeClick();
  if (pressed || click) wakeSound(sound);
  handleKeys(keys);
  handleClick(click);

  if (!world.paused && !world.help) {
    world.time += dt;
    const clockEvent = tickClock(world, dt);
    if (clockEvent === 'dayend' && world.mode !== 'dayend') {
      world.cast = null;
      world.mode = 'dayend';
      announce(world, 'The lanterns go out');
    }
    tickParticles(particles, dt, world.weather.id, rng);
    for (const cruiser of cruisers) {
      cruiser.x += cruiser.dir * cruiser.speed * dt;
      cruiser.phase += dt * 3.2;
      if (cruiser.x > VIEW.width + 90) { cruiser.x = 470; }
      if (cruiser.x < 440) { cruiser.x = VIEW.width + 60; }
    }

    const lean = input.pollLean();
    if (world.mode === 'title') {
      if (pressed) {
        world.mode = 'idle';
        announce(world, `${spotOf(world).name} · ${phaseOf(world).name}`);
        say(world, 'Hold SPACE to charge your cast. Further is deeper; deeper is rarer.', 4.6);
      }
    } else if (world.mode === 'dayend') {
      if (pressed) {
        const met = startNextDay(world);
        announce(world, `Day ${world.day} — dawn`);
        say(world, met ? 'Goal met yesterday. The harbour raises the bar.' : 'A new day, a fresh tide. Beat the goal.', 4.4);
      }
    } else if (world.mode === 'shop') {
      if (pressed) {
        if (shopSelected === -1) sellAll();
        else buyRow(SHOP_ROWS[shopSelected]);
      }
    } else if (world.mode === 'log') {
      if (pressed) world.mode = 'idle';
    } else if (world.mode === 'caught') {
      if (pressed) {
        world.mode = 'idle';
        if (world.creel.length >= gearOf(world).creelCap) {
          world.mode = 'shop';
          shopSelected = -1;
          say(world, 'Creel full — sell the day before it spoils.', 4);
        }
      }
    } else if (world.mode === 'idle') {
      world.anglerX = clamp(world.anglerX + lean * 190 * dt, 120, 470);
      if (pressed) {
        if (world.creel.length >= gearOf(world).creelCap) {
          world.mode = 'shop';
          shopSelected = -1;
          say(world, 'Creel full — sell before you cast again.', 4);
        } else beginCharge(world);
      }
    } else if (world.mode === 'charging') {
      tickCharge(world, dt);
      if (!input.pressHeld) {
        const cast = looseCast(world);
        sfx.castWhoosh(sound);
        void cast;
      }
    } else if (world.mode === 'casting' || world.mode === 'waiting' || world.mode === 'bite') {
      if (pressed && world.mode !== 'casting') {
        const ev = strike(world);
        if (ev) handleEvents([ev]);
      } else {
        handleEvents(tickCast(world, dt));
      }
    } else if (world.mode === 'fight') {
      handleEvents(tickFight(world, dt, { reel: input.pressHeld, lean }));
    }
  }

  draw();
}

function draw() {
  const scale = canvas.width / VIEW.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const blend = blendedPhase(PHASES, world.hour);
  drawSky(ctx, blend, world.hour, world.time);
  drawGulls(ctx, particles, blend.lantern > 0.5);
  drawShore(ctx, spotOf(world), blend, world.time);
  drawWater(ctx, blend, world.time, world.weather.id);
  drawBoat(ctx, blend, world.time);
  for (const cruiser of cruisers) {
    drawFish(ctx, cruiser.species, cruiser.x, cruiser.y + Math.sin(cruiser.phase) * 4, cruiser.len, {
      wag: Math.sin(cruiser.phase * 2.2), flip: cruiser.dir < 0, silhouette: true,
    });
  }
  drawPier(ctx, blend, world.time);
  // The hooked fish, leaping clear or wallowing at the surface.
  const cast = world.cast;
  if (cast?.stage === 'fight') {
    const leaping = cast.leaping > 0;
    const leapT = leaping ? (0.85 - cast.leaping) / 0.85 : 0;
    const fy = leaping
      ? VIEW.waterline - Math.sin(leapT * Math.PI) * 96
      : cast.fishY;
    drawFish(ctx, cast.fish.species, cast.fishX, fy, 74 + Math.cbrt(cast.fish.kg) * 52, {
      wag: Math.sin(world.time * 13) * 0.9,
      angle: leaping ? (leapT - 0.5) * -1.15 * cast.runDir : Math.sin(world.time * 6) * 0.08,
      flip: cast.runDir < 0,
      glow: cast.fish.species.rarity >= 4,
    });
    if (!leaping) ripple(particles, cast.fishX, VIEW.waterline + 18, 44);
  }
  drawAngler(ctx, world, world.time);
  drawLineAndBobber(ctx, world, world.time);
  drawParticles(ctx, particles, blend.lantern);
  drawHud(ctx, world);
  drawPowerMeter(ctx, world);
  drawFightMeters(ctx, world, world.time);
  if (world.mode === 'caught') drawCatchCard(ctx, world, world.time);
  if (world.mode === 'log') drawLogBook(ctx, world);
  if (world.mode === 'shop') drawShop(ctx, world, shopSelected);
  if (world.mode === 'dayend') drawDayEnd(ctx, world);
  if (world.help) drawHelp(ctx);
  if (world.mode === 'title') drawTitle(ctx, world, world.time);
  if (world.paused) {
    ctx.fillStyle = 'rgba(8,18,32,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.font = '900 44px "Segoe UI", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PAUSED — P to resume', VIEW.width / 2, VIEW.height / 2);
  }
  drawBannerAndMessage(ctx, world);
}

requestAnimationFrame(frame);
