// Gobble Dash — a tiny seeded RNG (mulberry32) so a run with a fixed seed
// plays exactly the same way twice. Screenshots and play-tests rely on it.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an element of `items` with the rng, and a number in [min, max).
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
