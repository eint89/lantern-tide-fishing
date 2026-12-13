// A tiny harbour orchestra, synthesised live: plucked notes for the catch,
// filtered noise for splashes, a ratchet click for the reel. No audio files.

export function createSound() {
  return { ctx: null, master: null, muted: false };
}

export function wakeSound(sound) {
  if (sound.ctx || typeof AudioContext === 'undefined') return;
  try {
    sound.ctx = new AudioContext();
    sound.master = sound.ctx.createGain();
    sound.master.gain.value = 0.5;
    sound.master.connect(sound.ctx.destination);
  } catch { sound.ctx = null; }
}

function tone(sound, freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!sound.ctx || sound.muted) return;
  const t0 = sound.ctx.currentTime + delay;
  const osc = sound.ctx.createOscillator();
  const env = sound.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(sound.master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(sound, dur, cutoff, gain = 0.12) {
  if (!sound.ctx || sound.muted) return;
  const len = Math.floor(sound.ctx.sampleRate * dur);
  const buffer = sound.ctx.createBuffer(1, len, sound.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = sound.ctx.createBufferSource();
  src.buffer = buffer;
  const filter = sound.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const env = sound.ctx.createGain();
  env.gain.value = gain;
  src.connect(filter).connect(env).connect(sound.master);
  src.start();
}

export const sfx = {
  castWhoosh: (s) => noise(s, 0.35, 1400, 0.07),
  plip: (s) => { tone(s, 620, 0.14, 'sine', 0.12, 240); noise(s, 0.12, 900, 0.05); },
  nibble: (s) => tone(s, 880, 0.07, 'triangle', 0.06, 660),
  bite: (s) => { tone(s, 1180, 0.16, 'square', 0.05, 1560); noise(s, 0.2, 1600, 0.1); },
  hook: (s) => tone(s, 392, 0.22, 'triangle', 0.16, 784),
  reelClick: (s) => tone(s, 1900, 0.03, 'square', 0.025),
  surge: (s) => noise(s, 0.4, 700, 0.09),
  snap: (s) => { tone(s, 1400, 0.1, 'sawtooth', 0.1, 180); noise(s, 0.18, 2400, 0.08); },
  escape: (s) => tone(s, 520, 0.4, 'sine', 0.1, 196),
  coin: (s) => { tone(s, 1320, 0.1, 'square', 0.05); tone(s, 1760, 0.16, 'square', 0.05, null, 0.07); },
  buy: (s) => { tone(s, 784, 0.12, 'triangle', 0.12); tone(s, 1046, 0.18, 'triangle', 0.12, null, 0.09); },
  catchFanfare: (s, rarity) => {
    const base = [523, 659, 784, 1046, 1318];
    const notes = base.slice(0, 2 + rarity);
    notes.forEach((f, i) => tone(s, f, 0.34, 'triangle', 0.15, null, i * 0.09));
    if (rarity >= 4) tone(s, 1568, 0.6, 'sine', 0.14, null, notes.length * 0.09);
  },
};
