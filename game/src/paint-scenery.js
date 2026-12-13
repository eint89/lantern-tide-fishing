// The harbour itself: sky by the hour, headlands, a lighthouse, the pier with
// its lanterns, moored boats, and water that moves in layered light.

import { VIEW } from './config.js';
import { clamp, lerp } from './random.js';

function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`;
}

// Blend two daylight phases so dawn melts into morning instead of snapping.
export function blendedPhase(phases, hour) {
  let current = phases[phases.length - 1];
  let next = phases[0];
  for (let i = 0; i < phases.length; i++) {
    if (hour >= phases[i].from && hour < phases[i].to) {
      current = phases[i];
      next = phases[(i + 1) % phases.length];
      break;
    }
  }
  const span = current.to - current.from;
  const t = clamp((hour - (current.to - span * 0.22)) / (span * 0.22), 0, 1);
  return {
    current, t,
    sky: current.sky.map((c, i) => mixHex(c, next.sky[i], t)),
    water: current.water.map((c, i) => mixHex(c, next.water[i], t)),
    sun: lerp(current.sun, next.sun, t),
    lantern: lerp(current.lantern, next.lantern, t),
  };
}

export function drawSky(ctx, blend, hour, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterline);
  grad.addColorStop(0, blend.sky[0]);
  grad.addColorStop(0.62, blend.sky[1]);
  grad.addColorStop(1, blend.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.waterline + 2);

  // Stars fade in with the lanterns.
  if (blend.lantern > 0.35) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % VIEW.width;
      const y = (i * 97) % 250;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.4 + i));
      ctx.globalAlpha = (blend.lantern - 0.35) * twinkle;
      ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // Sun low at the edges of the day, high and white at noon; moon at night.
  const dayFrac = clamp((hour - 6) / 14, 0, 1);
  if (blend.sun > 0.02) {
    const sx = lerp(150, 1080, dayFrac);
    const sy = VIEW.waterline - 40 - Math.sin(dayFrac * Math.PI) * 250;
    const warm = 1 - Math.sin(dayFrac * Math.PI);
    const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
    halo.addColorStop(0, `rgba(255,${Math.round(lerp(240, 170, warm))},150,${0.75 * blend.sun + 0.2})`);
    halo.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = warm > 0.55 ? '#ffb066' : '#fff3cf';
    ctx.beginPath();
    ctx.arc(sx, sy, 30 - warm * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (blend.lantern > 0.55) {
    const mx = 1052, my = 92;
    ctx.fillStyle = 'rgba(240,244,255,0.16)';
    ctx.beginPath(); ctx.arc(mx, my, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef1f8';
    ctx.beginPath(); ctx.arc(mx, my, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = blend.sky[0];
    ctx.beginPath(); ctx.arc(mx + 11, my - 6, 21, 0, Math.PI * 2); ctx.fill();
  }

  // Drifting cloud banks, lit from beneath at the day's edges.
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 271 + time * (5 + i * 1.7)) % (VIEW.width + 340)) - 170;
    const cy = 52 + (i % 3) * 44;
    const scale = 0.75 + (i % 4) * 0.22;
    ctx.fillStyle = blend.lantern > 0.6 ? 'rgba(30,42,70,0.75)' : 'rgba(255,252,246,0.82)';
    for (const [ox, oy, r] of [[0, 0, 42], [44, 6, 32], [-46, 8, 30], [8, -14, 30]]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox * scale, cy + oy * scale, r * scale * 1.5, r * scale * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function headland(ctx, baseY, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.width + 10, baseY);
  ctx.closePath();
  ctx.fill();
}

export function drawShore(ctx, spot, blend, time) {
  const dark = blend.lantern;
  const far = mixHex('#5e7d94', '#141f38', dark * 0.85);
  const near = mixHex('#3c5a52', '#0e1c26', dark * 0.85);
  headland(ctx, VIEW.waterline, [[0, 330], [180, 268], [360, 316], [560, 252], [780, 308], [980, 262], [1180, 318], [1290, 286]], far);
  if (spot.shore === 'marsh') {
    headland(ctx, VIEW.waterline, [[0, 372], [240, 348], [520, 368], [820, 344], [1100, 366], [1290, 350]], near);
    // Reed beds swaying at the water's edge.
    ctx.strokeStyle = mixHex('#5e8c4e', '#16281e', dark * 0.8);
    ctx.lineWidth = 3;
    for (let i = 0; i < 70; i++) {
      const x = 560 + ((i * 53) % 700);
      const h = 34 + ((i * 29) % 40);
      const sway = Math.sin(time * 1.3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterline + 16);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterline + 16 - h * 0.6, x + sway, VIEW.waterline + 16 - h);
      ctx.stroke();
      if (i % 6 === 0) {
        ctx.fillStyle = mixHex('#7d5a34', '#241a10', dark * 0.8);
        ctx.fillRect(x + sway - 2.4, VIEW.waterline + 12 - h, 4.8, 13);
      }
    }
  } else if (spot.shore === 'rocks') {
    ctx.fillStyle = mixHex('#5a646e', '#18222e', dark * 0.85);
    for (const [x, w, h] of [[700, 190, 58], [880, 150, 84], [1030, 210, 64], [1200, 130, 44]]) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2, VIEW.waterline + 18);
      ctx.lineTo(x - w * 0.22, VIEW.waterline + 18 - h);
      ctx.lineTo(x + w * 0.18, VIEW.waterline + 18 - h * 0.82);
      ctx.lineTo(x + w / 2, VIEW.waterline + 18);
      ctx.closePath();
      ctx.fill();
    }
    // White water worrying the rocks.
    ctx.strokeStyle = 'rgba(240,250,252,0.65)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const x = 660 + i * 68;
      const wob = Math.sin(time * 2.4 + i * 1.7) * 7;
      ctx.beginPath();
      ctx.ellipse(x, VIEW.waterline + 20, 30 + wob, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    headland(ctx, VIEW.waterline, [[0, 378], [300, 356], [640, 374], [980, 352], [1290, 372]], near);
  }
  drawLighthouse(ctx, blend, time, spot.shore === 'cove' ? 1136 : 1178);
}

function drawLighthouse(ctx, blend, time, x) {
  const baseY = VIEW.waterline - 6;
  const topY = baseY - 168;
  ctx.fillStyle = mixHex('#e8e2d4', '#8a94a8', blend.lantern * 0.7);
  ctx.beginPath();
  ctx.moveTo(x - 17, baseY);
  ctx.lineTo(x - 11, topY);
  ctx.lineTo(x + 11, topY);
  ctx.lineTo(x + 17, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = mixHex('#c94e42', '#5e2a30', blend.lantern * 0.6);
  for (const [y0, y1] of [[topY + 26, topY + 52], [topY + 84, topY + 110]]) {
    const w0 = lerp(11, 17, (y0 - topY) / 168);
    const w1 = lerp(11, 17, (y1 - topY) / 168);
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#22303e';
  ctx.fillRect(x - 13, topY - 16, 26, 18);
  ctx.beginPath();
  ctx.moveTo(x - 16, topY - 16); ctx.lineTo(x, topY - 34); ctx.lineTo(x + 16, topY - 16);
  ctx.closePath();
  ctx.fill();
  if (blend.lantern > 0.25) {
    const lampY = topY - 7;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x, lampY, 6.5, 0, Math.PI * 2); ctx.fill();
    const sweep = Math.sin(time * 0.45) * 0.5 - 0.25;
    const beam = ctx.createLinearGradient(x, lampY, x - 460, lampY + sweep * 300);
    beam.addColorStop(0, `rgba(255,233,168,${0.34 * blend.lantern})`);
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, lampY);
    ctx.lineTo(x - 470, lampY + sweep * 300 - 52);
    ctx.lineTo(x - 470, lampY + sweep * 300 + 52);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawWater(ctx, blend, time, weatherId) {
  const grad = ctx.createLinearGradient(0, VIEW.waterline, 0, VIEW.height);
  grad.addColorStop(0, blend.water[0]);
  grad.addColorStop(1, blend.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterline, VIEW.width, VIEW.height - VIEW.waterline);

  // Light path: sun or moon glitter down the middle of the harbour.
  const glitter = blend.sun > 0.1 || blend.lantern > 0.6;
  if (glitter) {
    const gx = blend.lantern > 0.6 ? 1052 : 700;
    for (let i = 0; i < 46; i++) {
      const y = VIEW.waterline + 12 + i * 6.4;
      const spread = 26 + i * 3.4;
      const x = gx + Math.sin(time * 1.8 + i * 2.3) * spread * 0.55;
      const w = 14 + ((i * 31) % 40);
      ctx.fillStyle = blend.lantern > 0.6 ? 'rgba(220,232,255,0.28)' : 'rgba(255,214,150,0.34)';
      ctx.fillRect(x - w / 2, y, w, 2.6);
    }
  }

  // Layered wavelets, faster and taller when the weather turns.
  const chop = weatherId === 'breeze' || weatherId === 'rain' ? 1.7 : 1;
  for (let layer = 0; layer < 4; layer++) {
    const yBase = VIEW.waterline + 26 + layer * 62;
    ctx.strokeStyle = `rgba(225,244,248,${0.16 - layer * 0.025})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const y = yBase + Math.sin(x * 0.018 + time * (1.1 + layer * 0.35) * chop + layer * 2) * 4.2 * chop;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Depth shading: the deep water past the drop-off reads darker.
  const deep = ctx.createLinearGradient(760, 0, VIEW.width, 0);
  deep.addColorStop(0, 'rgba(6,18,32,0)');
  deep.addColorStop(1, 'rgba(6,18,32,0.3)');
  ctx.fillStyle = deep;
  ctx.fillRect(760, VIEW.waterline, VIEW.width - 760, VIEW.height - VIEW.waterline);
}

export function drawPier(ctx, blend, time) {
  const y = VIEW.pierY;
  const wood = mixHex('#7d5a3c', '#33241a', blend.lantern * 0.75);
  const woodDark = mixHex('#5e422a', '#241812', blend.lantern * 0.75);
  // Posts going down into the water, with their reflections.
  ctx.fillStyle = woodDark;
  for (const x of [36, 150, 264, 378, 492]) {
    ctx.fillRect(x, y + 8, 15, 118);
    ctx.globalAlpha = 0.22;
    ctx.fillRect(x + Math.sin(time * 2 + x) * 2, y + 126, 15, 44);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = wood;
  ctx.fillRect(0, y, 560, 15);
  ctx.fillStyle = woodDark;
  for (let x = 8; x < 560; x += 46) ctx.fillRect(x, y + 2, 3, 11);
  ctx.fillRect(0, y + 15, 560, 7);
  // Rope rail between two posts.
  ctx.strokeStyle = mixHex('#c9b18a', '#5e4c34', blend.lantern * 0.7);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(43, y - 52);
  ctx.quadraticCurveTo(200, y - 30, 385, y - 52);
  ctx.stroke();
  ctx.fillStyle = woodDark;
  ctx.fillRect(38, y - 58, 10, 58);
  ctx.fillRect(380, y - 58, 10, 58);

  // The lantern posts: the pier's name, lit from dusk to dawn.
  for (const x of [92, 330, 522]) {
    ctx.fillStyle = woodDark;
    ctx.fillRect(x - 3, y - 108, 6, 108);
    ctx.fillRect(x - 13, y - 116, 26, 6);
    const glow = blend.lantern;
    if (glow > 0.04) {
      const flicker = 0.9 + Math.sin(time * 7 + x) * 0.06 + Math.sin(time * 13 + x * 2) * 0.04;
      const halo = ctx.createRadialGradient(x, y - 96, 2, x, y - 96, 74 * flicker);
      halo.addColorStop(0, `rgba(255,205,110,${0.85 * glow})`);
      halo.addColorStop(0.35, `rgba(255,180,90,${0.32 * glow})`);
      halo.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 80, y - 176, 160, 160);
      // Lantern light spilled on the water below.
      ctx.fillStyle = `rgba(255,190,100,${0.16 * glow})`;
      for (let i = 0; i < 8; i++) {
        const wy = VIEW.waterline + 34 + i * 17;
        const w = 12 + i * 6 + Math.sin(time * 2.2 + i * 1.9 + x) * 7;
        ctx.fillRect(x - w / 2, wy, w, 3);
      }
    }
    ctx.fillStyle = glow > 0.1 ? '#ffd98a' : '#c9d4d8';
    ctx.fillRect(x - 8, y - 108, 16, 21);
    ctx.strokeStyle = '#22303e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 8, y - 108, 16, 21);
  }

  // Crates, a bucket and coiled rope: a working pier, not a stage.
  ctx.fillStyle = wood;
  ctx.fillRect(118, y - 34, 40, 34);
  ctx.strokeStyle = woodDark;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(118, y - 34, 40, 34);
  ctx.beginPath();
  ctx.moveTo(118, y - 34); ctx.lineTo(158, y); ctx.moveTo(158, y - 34); ctx.lineTo(118, y);
  ctx.stroke();
  ctx.fillStyle = mixHex('#8c9aa4', '#3c4652', blend.lantern * 0.7);
  ctx.beginPath();
  ctx.moveTo(428, y - 26); ctx.lineTo(458, y - 26); ctx.lineTo(454, y); ctx.lineTo(432, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = mixHex('#c9b18a', '#5e4c34', blend.lantern * 0.7);
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(196, y - 5 - i * 5, 24 - i * 4, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawBoat(ctx, blend, time) {
  const x = 664 + Math.sin(time * 0.4) * 8;
  const y = VIEW.waterline + 44 + Math.sin(time * 1.15) * 3.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.9) * 0.022);
  const hull = mixHex('#a84e42', '#452228', blend.lantern * 0.75);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-74, 0);
  ctx.lineTo(74, 0);
  ctx.quadraticCurveTo(56, 30, 22, 36);
  ctx.lineTo(-34, 36);
  ctx.quadraticCurveTo(-62, 28, -74, 0);
  ctx.fill();
  ctx.fillStyle = mixHex('#e8e2d4', '#7d8898', blend.lantern * 0.7);
  ctx.fillRect(-74, -7, 148, 8);
  ctx.fillStyle = mixHex('#5e422a', '#241812', blend.lantern * 0.75);
  ctx.fillRect(-3, -96, 6, 92);
  ctx.fillStyle = blend.lantern > 0.5 ? 'rgba(200,208,224,0.85)' : 'rgba(250,248,238,0.95)';
  ctx.beginPath();
  ctx.moveTo(5, -92);
  ctx.quadraticCurveTo(52, -52, 8, -12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -84);
  ctx.quadraticCurveTo(-40, -50, -8, -14);
  ctx.closePath();
  ctx.fill();
  if (blend.lantern > 0.2) {
    const halo = ctx.createRadialGradient(58, -22, 2, 58, -22, 42);
    halo.addColorStop(0, `rgba(255,205,110,${0.8 * blend.lantern})`);
    halo.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(12, -68, 92, 92);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(53, -30, 10, 14);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(225,244,248,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(x, y + 40, 86 + Math.sin(time * 1.6) * 8, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}
