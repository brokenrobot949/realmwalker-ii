// Seeded random numbers. The generator's whole state is one 32-bit number kept in the save (`save.rng`), so the
// same save run for the same time always gives the same result, and any run can be replayed to find a bug
// (design doc, How it is built). Nothing in the game calls Math.random except to seed a new save.

// mulberry32: one step of the generator, a number from 0 up to (not including) 1.
export function random(save) {
  const a = (save.rng + 0x6d2b79f5) | 0;
  save.rng = a >>> 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const chance = (save, p) => random(save) < p;
export const randInt = (save, min, max) => min + Math.floor(random(save) * (max - min + 1));
export const pick = (save, list) => list[Math.floor(random(save) * list.length)];

export function pickWeighted(save, list, weights) {
  let r = random(save) * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) {
    r -= weights[i];
    if (r < 0) return list[i];
  }
  return list[list.length - 1];
}

// A fresh seed for a new save: the only place the device's own randomness is used.
export const newSeed = () => (Math.floor(Math.random() * 0x100000000) ^ Date.now()) >>> 0;
