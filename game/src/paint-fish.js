// Procedural fish: six body plans, each species in its own colours, so a
// sprat, a ray and the Gilded Carp never read as the same silhouette twice.

function bodyPath(ctx, shape, len, h) {
  ctx.beginPath();
  if (shape === 'round') {
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(-len * 0.18, -h * 0.62, len * 0.28, -h * 0.34);
    ctx.quadraticCurveTo(len / 2, -h * 0.12, len / 2, 0);
    ctx.quadraticCurveTo(len / 2, h * 0.14, len * 0.28, h * 0.36);
    ctx.quadraticCurveTo(-len * 0.18, h * 0.62, -len / 2, 0);
  } else if (shape === 'flat') {
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(-len * 0.05, -h * 0.85, len * 0.34, -h * 0.3);
    ctx.quadraticCurveTo(len / 2, 0, len * 0.34, h * 0.3);
    ctx.quadraticCurveTo(-len * 0.05, h * 0.85, -len / 2, 0);
  } else if (shape === 'koi') {
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(-len * 0.22, -h * 0.55, len * 0.3, -h * 0.3);
    ctx.quadraticCurveTo(len / 2, -h * 0.1, len / 2, h * 0.05);
    ctx.quadraticCurveTo(len * 0.3, h * 0.42, -len * 0.22, h * 0.5);
    ctx.quadraticCurveTo(-len / 2, h * 0.3, -len / 2, 0);
  } else { // long, eel, ray share a tapered torpedo; fins and marks separate them
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(-len * 0.1, -h * 0.5, len * 0.36, -h * 0.22);
    ctx.quadraticCurveTo(len / 2, -h * 0.06, len / 2, 0);
    ctx.quadraticCurveTo(len / 2, h * 0.08, len * 0.36, h * 0.24);
    ctx.quadraticCurveTo(-len * 0.1, h * 0.5, -len / 2, 0);
  }
  ctx.closePath();
}

function tailFin(ctx, shape, len, h, wag) {
  ctx.beginPath();
  const sway = wag * h * 0.34;
  if (shape === 'koi') {
    ctx.moveTo(-len / 2 + 2, 0);
    ctx.quadraticCurveTo(-len / 2 - len * 0.3, -h * 0.75 + sway, -len / 2 - len * 0.34, sway * 1.4);
    ctx.quadraticCurveTo(-len / 2 - len * 0.3, h * 0.75 + sway, -len / 2 + 2, 0);
  } else if (shape === 'eel') {
    ctx.moveTo(-len / 2 + 4, -h * 0.16);
    ctx.quadraticCurveTo(-len / 2 - len * 0.26, sway, -len / 2 - len * 0.3, sway * 1.5);
    ctx.quadraticCurveTo(-len / 2 - len * 0.2, h * 0.2 + sway, -len / 2 + 4, h * 0.16);
  } else {
    ctx.moveTo(-len / 2 + 2, 0);
    ctx.lineTo(-len / 2 - len * 0.2, -h * 0.5 + sway);
    ctx.quadraticCurveTo(-len / 2 - len * 0.1, sway, -len / 2 - len * 0.2, h * 0.5 + sway);
    ctx.closePath();
  }
  ctx.fill();
}

function markings(ctx, species, len, h) {
  const { mark } = species.palette;
  ctx.save();
  bodyPath(ctx, species.shape, len, h);
  ctx.clip();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = mark;
  if (species.id === 'perch' || species.id === 'mackerel' || species.id === 'bass') {
    for (let i = 0; i < 6; i++) {
      const x = -len * 0.34 + i * len * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.6);
      ctx.quadraticCurveTo(x + len * 0.05, 0, x, h * 0.6);
      ctx.lineTo(x + len * 0.045, h * 0.6);
      ctx.quadraticCurveTo(x + len * 0.09, 0, x + len * 0.045, -h * 0.6);
      ctx.fill();
    }
  } else if (species.id === 'koi' || species.id === 'golden') {
    ctx.globalAlpha = 0.9;
    const blobs = [[-0.22, -0.12, 0.17], [0.08, 0.14, 0.13], [0.3, -0.16, 0.1], [-0.02, -0.28, 0.09]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * len, by * h, br * len, br * h * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'pike' || species.id === 'sturgeon' || species.id === 'ray') {
    for (let i = 0; i < 26; i++) {
      const x = ((i * 37) % 100) / 100 * len - len / 2;
      const y = (((i * 53) % 100) / 100 - 0.5) * h * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, 2.6 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.id === 'lanternfish') {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd76e';
    for (let i = 0; i < 7; i++) {
      const x = -len * 0.36 + i * len * 0.12;
      ctx.beginPath();
      ctx.arc(x, h * 0.22, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === 'flat' || species.shape === 'round') {
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.3 + i * len * 0.15, 0, h * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = mark;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  // Scale sheen: two soft arcs of light along the flank.
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(len * 0.05, -h * 0.24, len * 0.36, h * 0.16, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Draw one fish centred at (x, y), head toward +x, `len` pixels nose to tail-base.
// wag is -1..1 tail beat; silhouette paints a shadow-fish under the surface.
export function drawFish(ctx, species, x, y, len, opts = {}) {
  const { wag = 0, angle = 0, flip = false, silhouette = false, alpha = 1, glow = false } = opts;
  const h = len * (species.shape === 'flat' ? 0.62 : species.shape === 'eel' ? 0.2 : species.shape === 'ray' ? 0.34 : 0.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  if (glow && !silhouette) {
    ctx.shadowColor = species.palette.mark;
    ctx.shadowBlur = 26;
  }
  const pal = species.palette;
  const back = silhouette ? 'rgba(10,26,40,0.55)' : pal.back;
  const belly = silhouette ? 'rgba(10,26,40,0.4)' : pal.belly;
  const fin = silhouette ? 'rgba(10,26,40,0.5)' : pal.fin;

  if (species.shape === 'ray') {
    // Wings first: a wide diamond that undulates at the edges.
    ctx.fillStyle = back;
    ctx.beginPath();
    ctx.moveTo(len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.05, -h * 1.5 + wag * 9, -len * 0.42, -h * 0.4);
    ctx.quadraticCurveTo(-len * 0.2, 0, -len * 0.42, h * 0.4);
    ctx.quadraticCurveTo(len * 0.05, h * 1.5 - wag * 9, len * 0.52, 0);
    ctx.fill();
    ctx.strokeStyle = back;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(-len * 0.85, wag * 16, -len * 1.15, wag * 26);
    ctx.stroke();
  } else {
    ctx.fillStyle = fin;
    tailFin(ctx, species.shape, len, h, wag);
    // Dorsal fin.
    ctx.beginPath();
    ctx.moveTo(-len * 0.16, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.2, -h * 0.34);
    ctx.quadraticCurveTo(len * 0.02, -h * 0.46, -len * 0.16, -h * 0.42);
    ctx.fill();
  }

  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, back);
  grad.addColorStop(0.58, back);
  grad.addColorStop(1, belly);
  bodyPath(ctx, species.shape, len, h);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!silhouette) markings(ctx, species, len, h);

  // Pectoral fin, gill curve, eye, mouth — the face that sells the catch.
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, h * 0.2, len * 0.11, h * 0.16, 0.7 + wag * 0.3, 0, Math.PI * 2);
  ctx.fill();
  if (!silhouette) {
    ctx.strokeStyle = 'rgba(20,32,44,0.35)';
    ctx.lineWidth = Math.max(1.6, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#12202e';
    ctx.beginPath();
    ctx.arc(len * 0.38, -h * 0.13, Math.max(2.2, len * 0.026), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.39, -h * 0.16, Math.max(0.9, len * 0.01), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,32,44,0.55)';
    ctx.lineWidth = Math.max(1.6, len * 0.014);
    ctx.beginPath();
    ctx.arc(len * 0.47, h * 0.05, len * 0.045, 0.5, 2.4);
    ctx.stroke();
    if (species.id === 'catfish') {
      ctx.strokeStyle = pal.mark;
      ctx.lineWidth = 2.2;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, h * 0.08 * s);
        ctx.quadraticCurveTo(len * 0.66, h * 0.3 * s, len * 0.8, h * 0.22 * s + wag * 4);
        ctx.stroke();
      }
    }
    if (species.id === 'lanternfish') {
      // The lure: a stalk from the brow ending in a lit pearl.
      ctx.strokeStyle = pal.back;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(len * 0.34, -h * 0.4);
      ctx.quadraticCurveTo(len * 0.55, -h * 0.95, len * 0.68, -h * 0.72);
      ctx.stroke();
      ctx.fillStyle = '#ffd76e';
      ctx.shadowColor = '#ffd76e';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(len * 0.68, -h * 0.7, Math.max(3.4, len * 0.04), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
}

export function fishPixelLength(kg) {
  return 64 + Math.cbrt(kg) * 58;
}
