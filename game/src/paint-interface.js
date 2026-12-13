// Everything the player reads: the harbour HUD, the angler and rod, the
// tension and cast-power meters, the catch card, the log book and the shop.

import { SPOTS, VIEW } from './config.js';
import { RARITY } from './fish-species.js';
import { SHOP_ROWS } from './gear-and-shop.js';
import { clockLabel, creelValue, dayWorth, gearOf, goalOf, phaseOf, spotOf } from './harbour-world.js';
import { rodTip } from './casting-and-fight.js';
import { drawFish, fishPixelLength } from './paint-fish.js';
import { clamp, easeOutBack } from './random.js';

export const FONT = '"Segoe UI", "Trebuchet MS", Verdana, sans-serif';

export function panel(ctx, x, y, w, h, radius = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = 'rgba(13,26,40,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#f2ead8', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, world) {
  const gear = gearOf(world);
  panel(ctx, 16, 14, 1248, 62, 14);
  text(ctx, 'LANTERN TIDE', 36, 38, 25, '#ffd98a');
  text(ctx, `Day ${world.day} · ${clockLabel(world.hour)} ${phaseOf(world).name}`, 36, 62, 15, '#bcd2e0', 'left', 600);
  // The day's arc: dawn to lantern-light, with the sun's place on it.
  const arcX = 330, arcW = 300;
  const grad = ctx.createLinearGradient(arcX, 0, arcX + arcW, 0);
  grad.addColorStop(0, '#e8a37c'); grad.addColorStop(0.4, '#8fc3dd');
  grad.addColorStop(0.75, '#f2b879'); grad.addColorStop(1, '#24365a');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(arcX, 52, arcW, 9, 5); ctx.fill();
  const frac = clamp((world.hour - 6) / 16, 0, 1);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(arcX + frac * arcW, 56, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#22303e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, world.weather.name, arcX + arcW / 2, 32, 15, '#bcd2e0', 'center', 600);

  const stats = [
    [`Caught: ${world.caughtToday}`, '#ffffff'],
    [`Creel ${world.creel.length}/${gear.creelCap} · ${creelValue(world)}c`, world.creel.length >= gear.creelCap ? '#ffb066' : '#bcd2e0'],
    [`Coins ${world.coins}c`, '#ffd98a'],
    [`Day ${dayWorth(world)}c / goal ${goalOf(world)}c`, dayWorth(world) >= goalOf(world) ? '#8fd0a0' : '#bcd2e0'],
  ];
  let sx = 652;
  for (const [label, color] of stats) {
    text(ctx, label, sx, 38, 17, color);
    sx += ctx.measureText(label).width + 24;
  }
  text(ctx, `${gear.rod.name} · ${gear.lure.name} (Q) · ${spotOf(world).name}`, 652, 62, 14.5, '#93aec2', 'left', 600);

  // Spot tabs along the bottom: where you fish is a decision, so it stays visible.
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 196;
    const active = i === world.spotIndex;
    ctx.beginPath();
    ctx.roundRect(x, VIEW.height - 52, 186, 40, 11);
    ctx.fillStyle = active ? 'rgba(255,190,100,0.92)' : 'rgba(13,26,40,0.78)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(188,210,224,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, `${spot.key}  ${spot.name}`, x + 93, VIEW.height - 32, 16.5, active ? '#33240f' : '#d8e6f0', 'center');
  });
  panel(ctx, 812, VIEW.height - 52, 452, 40, 11);
  text(ctx, 'Hold SPACE cast · B shop · L log · H help', 1038, VIEW.height - 32, 15.5, '#bcd2e0', 'center', 600);
}

export function drawAngler(ctx, world, time) {
  const x = world.anglerX;
  const y = VIEW.pierY;
  const cast = world.cast;
  const lean = cast?.leaning ?? 0;
  const bob = Math.sin(time * 1.8) * 1.6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(lean * 0.07 + (world.mode === 'charging' ? -0.06 : 0.03));
  // Boots, legs, oilskin coat, scarf, hat: a harbour angler in a few shapes.
  ctx.fillStyle = '#2e3444';
  ctx.fillRect(-13, -46, 10, 44);
  ctx.fillRect(4, -46, 10, 44);
  ctx.fillStyle = '#1c222e';
  ctx.fillRect(-16, -6, 15, 7);
  ctx.fillRect(2, -6, 15, 7);
  const coat = ctx.createLinearGradient(0, -112, 0, -40);
  coat.addColorStop(0, '#e0a83e');
  coat.addColorStop(1, '#b97e26');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.quadraticCurveTo(-21, -88, -13, -108);
  ctx.lineTo(15, -108);
  ctx.quadraticCurveTo(22, -84, 18, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8c5f1a';
  ctx.fillRect(-17, -58, 36, 6);
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(2, -122, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94e42';
  ctx.beginPath();
  ctx.ellipse(1, -110, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(10, -112, 7, 20);
  ctx.fillStyle = '#33566e';
  ctx.beginPath();
  ctx.ellipse(2, -132, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -133, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#22303e';
  ctx.beginPath(); ctx.arc(9, -122, 2, 0, Math.PI * 2); ctx.fill();
  // Arms reaching to the rod grip; the rod itself bends with the line's load.
  const tip = rodTip(world);
  const gripX = 30, gripY = -88;
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -100);
  ctx.quadraticCurveTo(24, -92, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -96);
  ctx.quadraticCurveTo(18, -80, gripX - 7, gripY + 9);
  ctx.stroke();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(gripX, gripY, 5.5, 0, Math.PI * 2); ctx.fill();
  const bend = cast?.bend ?? 0.06;
  ctx.strokeStyle = '#4a3626';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(gripX - 12, gripY + 12);
  ctx.quadraticCurveTo(gripX + 42, gripY - 34, tip.x - x, tip.y - y - bob);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,240,230,0.75)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i <= 3; i++) {
    const t = i / 3;
    const gx = gripX + (tip.x - x - gripX) * t;
    const gy = gripY + (tip.y - y - bob - gripY) * t - Math.sin(t * Math.PI) * bend * 9;
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  return rodTip(world);
}

export function drawLineAndBobber(ctx, world, time) {
  const cast = world.cast;
  if (!cast) return;
  const tip = rodTip(world);
  ctx.strokeStyle = 'rgba(245,248,248,0.85)';
  ctx.lineWidth = 1.8;
  if (cast.stage === 'fight') {
    const leaping = cast.leaping > 0;
    const fx = cast.fishX;
    const fy = leaping
      ? VIEW.waterline - Math.sin((0.85 - cast.leaping) / 0.85 * Math.PI) * 96
      : cast.fishY - 8;
    const taut = clamp(cast.tension / 110, 0, 1);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) + (1 - taut) * 90, fx, fy);
    ctx.stroke();
    return;
  }
  if (cast.stage === 'charging') return;
  const bx = cast.bobberX;
  const by = cast.bobberY - (cast.stage === 'bite' ? 4 : 10);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 46, bx, by);
  ctx.stroke();
  // The bobber: red over white, impossible to miss when it plunges.
  const dipping = cast.dipUntil && world.time < cast.dipUntil;
  const bobY = by + (dipping ? 7 : 0);
  ctx.fillStyle = '#f4f2ea';
  ctx.beginPath(); ctx.arc(bx, bobY, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d94e3e';
  ctx.beginPath(); ctx.arc(bx, bobY, 9, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,44,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(bx, bobY, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#22303e';
  ctx.fillRect(bx - 1.6, bobY - 17, 3.2, 9);
  if (cast.stage === 'bite') {
    const pulse = 1 + Math.sin(time * 18) * 0.16;
    ctx.fillStyle = '#ffd76e';
    ctx.strokeStyle = '#7d4a12';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, bobY - 52, 21 * pulse, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    text(ctx, '!', bx, bobY - 51, 30, '#5e3608', 'center', 900);
    text(ctx, 'STRIKE!', bx, bobY - 92, 21, '#ffffff', 'center', 900);
  } else if (dipping) {
    text(ctx, '…', bx, bobY - 34, 26, 'rgba(255,255,255,0.9)', 'center', 900);
  }
}

export function drawPowerMeter(ctx, world) {
  const cast = world.cast;
  if (!cast || cast.stage !== 'charging') return;
  const x = world.anglerX + 120, y = VIEW.pierY - 210, w = 240, h = 26;
  panel(ctx, x - 14, y - 42, w + 28, 86, 13);
  text(ctx, 'CAST POWER — release to loose', x + w / 2, y - 22, 15, '#ffd98a', 'center');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#8fd0a0'); grad.addColorStop(0.62, '#f2c14e'); grad.addColorStop(1, '#d96a4e');
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y, w * cast.power, h, 8); ctx.fill();
  text(ctx, cast.power > 0.82 ? 'DEEP WATER!' : cast.power > 0.5 ? 'mid-harbour' : 'the shallows', x + w / 2, y + h + 17, 14.5, '#bcd2e0', 'center', 600);
}

export function drawFightMeters(ctx, world, time) {
  const cast = world.cast;
  if (!cast || cast.stage !== 'fight') return;
  const gear = gearOf(world);
  const x = 408, y = 124, w = 464;
  panel(ctx, x - 18, y - 34, w + 36, 128, 15);
  const fish = cast.fish;
  const rarity = RARITY[fish.species.rarity - 1];
  text(ctx, `HOOKED!  ${fish.species.name}`, x + w / 2, y - 12, 23, rarity.color, 'center', 900);
  // Tension: green to amber to the red that strains the line.
  text(ctx, 'LINE TENSION', x, y + 20, 13.5, '#93aec2', 'left', 700);
  const tFrac = clamp(cast.tension / gear.tensionCap, 0, 1);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#5ec97d'); grad.addColorStop(0.55, '#f2c14e'); grad.addColorStop(0.78, '#e8843e'); grad.addColorStop(1, '#d94e3e');
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.roundRect(x, y + 30, w, 17, 7); ctx.fill();
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(x, y + 30, w * tFrac, 17, 7); ctx.fill();
  if (tFrac > 0.78) {
    ctx.strokeStyle = `rgba(255,90,70,${0.6 + Math.sin(time * 14) * 0.4})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 3, y + 27, w + 6, 23, 9); ctx.stroke();
    text(ctx, 'EASE OFF — THE LINE IS STRAINING!', x + w / 2, y + 62, 15.5, '#ff9a86', 'center', 900);
  }
  // Distance to the pier and the fish's remaining fight.
  const dFrac = clamp(1 - cast.distance / cast.startDistance, 0, 1);
  text(ctx, `to the pier ${Math.max(0, cast.distance).toFixed(0)}m`, x, y + 62, 14, '#bcd2e0', 'left', 600);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.roundRect(x + 128, y + 55, w - 128, 11, 5); ctx.fill();
  ctx.fillStyle = '#7db8e8';
  ctx.beginPath(); ctx.roundRect(x + 128, y + 55, (w - 128) * dFrac, 11, 5); ctx.fill();
  const sFrac = clamp(cast.stamina / cast.maxStamina, 0, 1);
  text(ctx, cast.phase === 'surge' ? 'IT RUNS — ease off, lean against it (A/D)' : 'It rests — REEL! (hold SPACE)', x + w / 2, y + 84, 16, cast.phase === 'surge' ? '#ffb066' : '#8fd0a0', 'center', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.roundRect(x + 90, y + 94, w - 180, 8, 4); ctx.fill();
  ctx.fillStyle = '#c9a0e8';
  ctx.beginPath(); ctx.roundRect(x + 90, y + 94, (w - 180) * sFrac, 8, 4); ctx.fill();
}

export function drawCatchCard(ctx, world, time) {
  const entry = world.lastCatch;
  if (!entry) return;
  const age = time - (world.catchShownAt ?? time);
  const pop = easeOutBack(clamp(age / 0.45, 0, 1));
  const w = 560, h = 330;
  const x = VIEW.width / 2 - w / 2, y = 150;
  ctx.save();
  ctx.translate(VIEW.width / 2, y + h / 2);
  ctx.scale(pop, pop);
  ctx.translate(-VIEW.width / 2, -(y + h / 2));
  panel(ctx, x, y, w, h, 20);
  const rarity = RARITY[entry.species.rarity - 1];
  text(ctx, entry.record ? 'PERSONAL RECORD!' : entry.trophy ? 'A TROPHY FISH!' : 'LANDED!', VIEW.width / 2, y + 38, 21, '#ffd98a', 'center', 900);
  drawFish(ctx, entry.species, VIEW.width / 2, y + 128, Math.min(330, fishPixelLength(entry.kg) * 1.55), {
    wag: Math.sin(time * 5) * 0.5, glow: entry.species.rarity >= 4,
  });
  text(ctx, entry.species.name, VIEW.width / 2, y + 208, 34, '#ffffff', 'center', 900);
  const stars = '★'.repeat(entry.species.rarity) + '☆'.repeat(5 - entry.species.rarity);
  text(ctx, `${stars}  ${rarity.name}`, VIEW.width / 2, y + 240, 19, rarity.color, 'center', 800);
  text(ctx, `${entry.kg.toFixed(2)} kg · ${entry.lengthCm} cm · worth ${entry.value} coins`, VIEW.width / 2, y + 272, 20, '#f2ead8', 'center', 800);
  text(ctx, `Caught today: ${world.caughtToday}   ·   ${entry.spot} at ${entry.at}`, VIEW.width / 2, y + 300, 16, '#93aec2', 'center', 600);
  ctx.restore();
  text(ctx, 'SPACE / click to cast again', VIEW.width / 2, y + h + 34, 17, 'rgba(255,255,255,0.92)', 'center', 700);
}

export function drawLogBook(ctx, world) {
  const w = 760, h = 520, x = VIEW.width / 2 - w / 2, y = 104;
  panel(ctx, x, y, w, h, 18);
  text(ctx, `DAY ${world.day} LOG — what the harbour gave`, VIEW.width / 2, y + 40, 25, '#ffd98a', 'center', 900);
  text(ctx, `Caught: ${world.caughtToday}   ·   Sold: ${world.earnedToday}c   ·   In creel: ${creelValue(world)}c   ·   Day worth: ${dayWorth(world)}c of ${goalOf(world)}c goal`, VIEW.width / 2, y + 74, 17, '#bcd2e0', 'center', 700);
  if (world.log.length === 0) {
    text(ctx, 'Nothing yet. The fish are down there, deciding.', VIEW.width / 2, y + 190, 19, '#93aec2', 'center', 600);
  }
  const rows = world.log.slice(-11).reverse();
  rows.forEach((entry, i) => {
    const ry = y + 116 + i * 34;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath(); ctx.roundRect(x + 26, ry - 15, w - 52, 30, 8); ctx.fill();
    }
    drawFish(ctx, entry.species, x + 78, ry, 62, { wag: 0.2 });
    text(ctx, entry.species.name, x + 126, ry, 17.5, '#ffffff');
    text(ctx, `${entry.kg.toFixed(2)} kg`, x + 392, ry, 16, '#bcd2e0');
    text(ctx, entry.spot, x + 486, ry, 15.5, '#93aec2');
    text(ctx, entry.at, x + 624, ry, 15.5, '#93aec2');
    text(ctx, `${entry.value}c`, x + w - 40, ry, 17.5, '#ffd98a', 'right', 800);
  });
  text(ctx, 'L or ESC to close · B for the shop', VIEW.width / 2, y + h - 26, 15.5, '#93aec2', 'center', 600);
}

export function drawShop(ctx, world, selected) {
  const w = 880, h = 552, x = VIEW.width / 2 - w / 2, y = 92;
  panel(ctx, x, y, w, h, 18);
  text(ctx, 'THE HARBOUR SHOP', VIEW.width / 2, y + 38, 27, '#ffd98a', 'center', 900);
  text(ctx, `Coins: ${world.coins}c   ·   Creel: ${world.creel.length} fish worth ${creelValue(world)}c   ·   Day worth: ${dayWorth(world)}c / goal ${goalOf(world)}c`, VIEW.width / 2, y + 70, 17, '#bcd2e0', 'center', 700);
  // Sell row first: turning the day into coins is the shop's whole point.
  const sellSel = selected === -1;
  ctx.beginPath(); ctx.roundRect(x + 30, y + 92, w - 60, 46, 11);
  ctx.fillStyle = sellSel ? 'rgba(255,190,100,0.92)' : 'rgba(94,201,125,0.2)';
  ctx.fill();
  ctx.strokeStyle = sellSel ? '#ffe9a8' : 'rgba(143,208,160,0.6)';
  ctx.lineWidth = 2; ctx.stroke();
  text(ctx, world.creel.length ? `SELL THE CREEL — ${world.creel.length} fish for ${creelValue(world)} coins` : 'Creel is empty — go catch something worth selling',
    VIEW.width / 2, y + 115, 19, sellSel ? '#33240f' : '#c9ecd2', 'center', 900);
  SHOP_ROWS.forEach((row, i) => {
    const col = i % 2, r = Math.floor(i / 2);
    const rx = x + 30 + col * ((w - 60) / 2 + 8);
    const ry = y + 148 + r * 60;
    const rw = (w - 76) / 2;
    const owned = world.owned.has(row.id);
    const afford = world.coins >= row.price;
    const sel = selected === i;
    ctx.beginPath(); ctx.roundRect(rx, ry, rw, 54, 11);
    ctx.fillStyle = sel ? 'rgba(255,190,100,0.9)' : owned ? 'rgba(94,201,125,0.16)' : 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = sel ? '#ffe9a8' : 'rgba(188,210,224,0.35)';
    ctx.lineWidth = 2; ctx.stroke();
    const ink = sel ? '#33240f' : '#ffffff';
    const sub = sel ? '#5e451a' : '#93aec2';
    text(ctx, `${row.kind.toUpperCase()} · ${row.name}`, rx + 16, ry + 18, 16.5, ink);
    text(ctx, row.blurb, rx + 16, ry + 38, 13.5, sub, 'left', 600);
    text(ctx, owned ? 'OWNED ✓' : `${row.price}c`, rx + rw - 16, ry + 18, 17, owned ? '#8fd0a0' : afford ? '#ffd98a' : '#ff9a86', 'right', 900);
  });
  text(ctx, 'Arrows / mouse to choose · ENTER or click to buy · B or ESC to close', VIEW.width / 2, y + h - 24, 15.5, '#93aec2', 'center', 600);
}

export function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(8,18,32,0.42)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'LANTERN TIDE', VIEW.width / 2, 168, 84, '#ffd98a', 'center', 900);
  text(ctx, 'One harbour. Four waters. A day that pays.', VIEW.width / 2, 226, 26, '#e8f0f4', 'center', 700);
  const lines = [
    'Hold SPACE (or mouse) to charge the cast, release to loose it — further is deeper.',
    'Nibbles tease with “…”. When the bobber plunges and “!” flashes, STRIKE.',
    'Reel through the rests, ease through the surges, lean A/D against the run.',
    'Sell the creel, upgrade rod, line and lure, and beat the day’s coin goal.',
    'Spots 1–4 · Q lure · B shop · L log · H help · M mute',
  ];
  lines.forEach((line, i) => text(ctx, line, VIEW.width / 2, 292 + i * 36, 20, '#d8e6f0', 'center', 600));
  const pulse = 0.75 + Math.sin(time * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'Press SPACE or click to start the day', VIEW.width / 2, 512, 27, '#ffffff', 'center', 900);
  ctx.globalAlpha = 1;
  void world;
}

export function drawDayEnd(ctx, world) {
  ctx.fillStyle = 'rgba(8,14,28,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 680, h = 430, x = VIEW.width / 2 - w / 2, y = 138;
  panel(ctx, x, y, w, h, 20);
  const met = dayWorth(world) >= goalOf(world);
  text(ctx, `DAY ${world.day} — THE LANTERNS GO OUT`, VIEW.width / 2, y + 48, 27, '#ffd98a', 'center', 900);
  const rows = [
    ['Fish caught', `${world.caughtToday}`],
    ['Fish that got away', `${world.escapedToday}`],
    ['Coins earned', `${world.earnedToday}c`],
    ['Still in the creel', `${creelValue(world)}c`],
    ['Day worth', `${dayWorth(world)}c`],
    ['Goal', `${goalOf(world)}c ${met ? '— MET ✓' : '— missed'}`],
    ['Best fish', world.bestToday ? `${world.bestToday.species.name} · ${world.bestToday.kg.toFixed(2)} kg · ${world.bestToday.value}c` : '—'],
    ['Purse', `${world.coins}c`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 102 + i * 36;
    text(ctx, label, x + 70, ry, 19, '#93aec2');
    text(ctx, value, x + w - 70, ry, 19, '#ffffff', 'right', 800);
  });
  text(ctx, 'SPACE for the next dawn', VIEW.width / 2, y + h - 30, 19, '#ffd98a', 'center', 800);
}

export function drawHelp(ctx) {
  const w = 720, h = 470, x = VIEW.width / 2 - w / 2, y = 122;
  panel(ctx, x, y, w, h, 18);
  text(ctx, 'HOW TO FISH THE HARBOUR', VIEW.width / 2, y + 42, 26, '#ffd98a', 'center', 900);
  const lines = [
    ['SPACE / mouse hold', 'Charge the cast; release to loose it. Further = deeper water.'],
    ['SPACE / click', 'Strike when the bobber plunges. Early spooks it; late loses the bait.'],
    ['Hold SPACE', 'Reel. Gain line while it rests; tension climbs while it surges.'],
    ['A / D or ← →', 'Lean against the run to bleed tension; move along the pier at rest.'],
    ['1 2 3 4', 'Lantern Pier · Reed Marsh · Rocky Point · Moonlit Cove.'],
    ['Q', 'Swap lure. Rare fish need rare temptation.'],
    ['B / L', 'Shop (sell + upgrade) and the day log.'],
    ['P / M / H', 'Pause, mute, this help.'],
    ['The day', '06:00–22:00. Species feed by spot, depth and hour; rain quickens bites.'],
  ];
  lines.forEach(([key, desc], i) => {
    const ry = y + 92 + i * 40;
    text(ctx, key, x + 44, ry, 17.5, '#ffd98a');
    text(ctx, desc, x + 248, ry, 16.5, '#d8e6f0', 'left', 600);
  });
  text(ctx, 'H or ESC to close', VIEW.width / 2, y + h - 26, 15.5, '#93aec2', 'center', 600);
}

export function drawBannerAndMessage(ctx, world) {
  if (world.banner && world.time < world.bannerUntil) {
    const left = world.bannerUntil - world.time;
    ctx.globalAlpha = clamp(left / 0.5, 0, 1);
    text(ctx, world.banner, VIEW.width / 2, 122, 30, '#ffffff', 'center', 900);
    ctx.globalAlpha = 1;
  }
  if (world.message && world.time < world.messageUntil) {
    panel(ctx, VIEW.width / 2 - 360, VIEW.height - 108, 720, 42, 12);
    text(ctx, world.message, VIEW.width / 2, VIEW.height - 87, 18, '#f2ead8', 'center', 700);
  }
}
