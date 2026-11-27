// Return a deterministic Mulberry32 generator for repeatable runs.
export function rng(seed = 7) {
  let state = seed >>> 0;

  return function nextRandom() {
    state = (state + 0x6D2B79F5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Produce a deterministic integer in the half-open interval [minimum, maximum).
export function randomInt(random, minimum, maximum) {
  const span = Math.max(0, maximum - minimum);
  return minimum + Math.floor(random() * span);
}

// Select one array entry using a generator created by rng().
export function randomChoice(random, values) {
  if (values.length === 0) {
    return undefined;
  }
  return values[randomInt(random, 0, values.length)];
}

// Make a stable unsigned seed suitable for passing to rng().
export function normalizeSeed(seed) {
  const numericSeed = Number(seed);
  if (!Number.isFinite(numericSeed)) {
    return 7;
  }
  return numericSeed >>> 0;
}

// Create a generator that maps each draw into a requested numeric range.
export function rngRange(seed, minimum, maximum) {
  const random = rng(seed);
  const span = maximum - minimum;
  return () => minimum + random() * span;
}

// Return a reproducible shuffled copy without mutating the input array.
export function shuffled(seed, values) {
  const random = rng(seed);
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = randomInt(random, 0, index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

// Allow callers to derive an independent generator from a parent draw.
export function forkRandom(random) {
  return rng(Math.floor(random() * 4294967296));
}
