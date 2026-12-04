// Deterministic random: one mulberry32 stream per seed, so ?shot= + ?seed=
// always renders the same sky. The game rules never roll dice — only the
// starfield and nebula drift with the seed.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded starfield: [x, y, radius, brightness] in map coordinates. */
export function makeStars(seed, count, w, h) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({ x: rnd() * w, y: rnd() * h, r: 0.5 + rnd() * 1.4, b: 0.25 + rnd() * 0.75 });
  }
  return stars;
}

/** Seeded nebula blobs: [x, y, radius, hue] in map coordinates. */
export function makeNebulae(seed, count, w, h) {
  const rnd = mulberry32(seed * 7 + 13);
  const hues = ['#1b2f55', '#241b4d', '#123a3a', '#3a1f2e'];
  const blobs = [];
  for (let i = 0; i < count; i += 1) {
    blobs.push({ x: rnd() * w, y: rnd() * h, r: 90 + rnd() * 150, hue: hues[i % hues.length] });
  }
  return blobs;
}
