// Splashes, ripples, rain, gulls and lantern motes: the harbour breathing
// around the fishing. Pure decoration, pooled so a long day stays smooth.

import { VIEW } from './config.js';

export function createParticles() {
  return { drops: [], rings: [], motes: [], gulls: [], rain: [] };
}

export function splash(p, x, y, strength, rng, color = '#dff2f4') {
  const n = Math.round(10 + strength * 26);
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + rng.range(-0.75, 0.75);
    const speed = rng.range(60, 190) * (0.5 + strength);
    p.drops.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: rng.range(0.35, 0.8), age: 0, size: rng.range(1.4, 3.6), color,
    });
  }
  ripple(p, x, y, 14 + strength * 30);
}

export function ripple(p, x, y, radius) {
  p.rings.push({ x, y, radius: radius * 0.3, target: radius, age: 0, life: 1.5 });
}

export function burst(p, x, y, color, rng, count = 26) {
  for (let i = 0; i < count; i++) {
    const angle = rng.range(0, Math.PI * 2);
    const speed = rng.range(40, 230);
    p.drops.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      life: rng.range(0.5, 1.1), age: 0, size: rng.range(1.8, 4), color, spark: true,
    });
  }
}

export function seedAmbient(p, rng) {
  for (let i = 0; i < 46; i++) {
    p.motes.push({ x: rng.range(0, VIEW.width), y: rng.range(120, VIEW.waterline), phase: rng.range(0, 6.28), drift: rng.range(4, 14) });
  }
  for (let i = 0; i < 5; i++) {
    p.gulls.push({ x: rng.range(0, VIEW.width), y: rng.range(60, 190), speed: rng.range(18, 38), phase: rng.range(0, 6.28), scale: rng.range(0.7, 1.25) });
  }
}

export function tickParticles(p, dt, weatherId, rng) {
  for (const d of p.drops) {
    d.age += dt;
    d.vy += (d.spark ? 260 : 620) * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
  }
  p.drops = p.drops.filter((d) => d.age < d.life);
  for (const r of p.rings) {
    r.age += dt;
    r.radius += (r.target - r.radius) * dt * 2.4;
  }
  p.rings = p.rings.filter((r) => r.age < r.life);
  for (const m of p.motes) {
    m.x += Math.sin(m.phase) * m.drift * dt;
    m.y += Math.cos(m.phase * 1.3) * 5 * dt;
    m.phase += dt * 0.7;
    if (m.x < -20) m.x = VIEW.width + 20;
    if (m.x > VIEW.width + 20) m.x = -20;
  }
  for (const g of p.gulls) {
    g.x += g.speed * dt;
    g.phase += dt * 6;
    if (g.x > VIEW.width + 60) { g.x = -60; g.y = 60 + rng.next() * 130; }
  }
  if (weatherId === 'rain') {
    for (let i = 0; i < 7; i++) {
      p.rain.push({ x: rng.range(-40, VIEW.width), y: -12, speed: rng.range(560, 760) });
    }
  }
  for (const r of p.rain) { r.y += r.speed * dt; r.x += 90 * dt; }
  p.rain = p.rain.filter((r) => r.y < VIEW.waterline + 26);
}

export function drawParticles(ctx, p, lanternGlow) {
  for (const r of p.rings) {
    const fade = 1 - r.age / r.life;
    ctx.strokeStyle = `rgba(220,242,246,${0.5 * fade})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const d of p.drops) {
    const fade = 1 - d.age / d.life;
    ctx.globalAlpha = fade;
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (lanternGlow > 0.15) {
    for (const m of p.motes) {
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(m.phase * 2.1));
      ctx.globalAlpha = lanternGlow * twinkle * 0.8;
      ctx.fillStyle = '#ffd76e';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = 'rgba(200,228,240,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const r of p.rain) {
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x - 3, r.y + 15);
  }
  ctx.stroke();
}

export function drawGulls(ctx, p, dark) {
  ctx.strokeStyle = dark ? 'rgba(20,28,44,0.75)' : 'rgba(250,252,252,0.9)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const g of p.gulls) {
    const flap = Math.sin(g.phase) * 7 * g.scale;
    const w = 15 * g.scale;
    ctx.beginPath();
    ctx.moveTo(g.x - w, g.y + flap);
    ctx.quadraticCurveTo(g.x - w * 0.4, g.y - 4 * g.scale, g.x, g.y);
    ctx.quadraticCurveTo(g.x + w * 0.4, g.y - 4 * g.scale, g.x + w, g.y + flap);
    ctx.stroke();
  }
}
