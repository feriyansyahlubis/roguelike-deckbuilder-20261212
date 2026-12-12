// rng.js — deterministic seeded random number generation for CINDERPATH.
// Every run is fully described by its seed: map layout, enemy rolls, card
// rewards and shop stock all draw from one mulberry32 stream whose state is
// stored inside the run object, so a saved game resumes bit-for-bit.
'use strict';
const RNG = (() => {
  // Hash an arbitrary seed string/number into a 32-bit integer (xmur3-style).
  function hashSeed(seed) {
    const s = String(seed);
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  // A tiny stateful generator. `state` is a plain number so it serializes
  // into localStorage together with the rest of the run.
  function make(seed) {
    return { state: hashSeed(seed) || 0x9e3779b9 };
  }

  // mulberry32 step: advance the state, return a float in [0, 1).
  function next(rng) {
    rng.state = (rng.state + 0x6d2b79f5) >>> 0;
    let t = rng.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(rng, lo, hi) { // inclusive both ends
    return lo + Math.floor(next(rng) * (hi - lo + 1));
  }

  function pick(rng, arr) {
    return arr[Math.floor(next(rng) * arr.length)];
  }

  // Weighted pick: items are [value, weight] pairs.
  function weighted(rng, pairs) {
    let total = 0;
    for (const p of pairs) total += p[1];
    let roll = next(rng) * total;
    for (const p of pairs) {
      roll -= p[1];
      if (roll < 0) return p[0];
    }
    return pairs[pairs.length - 1][0];
  }

  function shuffle(rng, arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(next(rng) * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function chance(rng, p) { return next(rng) < p; }

  return { hashSeed, make, next, int, pick, weighted, shuffle, chance };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = RNG;
