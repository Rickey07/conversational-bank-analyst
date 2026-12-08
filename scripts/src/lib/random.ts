/**
 * @file Seeded random-number helpers (int, pick, weighted pick, skewed amounts) for deterministic data generation.
 */

/** Deterministic PRNG (mulberry32), so every seed run produces identical data. */
export const createRandom = (seed: number) => {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => Math.floor(next() * (max - min + 1)) + min;

  const pick = <T>(items: readonly T[]): T => {
    const item = items[int(0, items.length - 1)];
    if (item === undefined) throw new Error('Cannot pick from an empty list');
    return item;
  };

  const weighted = <T extends { weight: number }>(items: readonly T[]): T => {
    const total = items.reduce((sum, item) => sum + item.weight, 0);
    let roll = next() * total;
    for (const item of items) {
      roll -= item.weight;
      if (roll <= 0) return item;
    }
    return items[items.length - 1] as T;
  };

  /** Skewed toward the low end: most payments are small, a few are large. */
  const skewedAmount = (min: number, max: number): number =>
    Math.round((min + (max - min) * next() ** 2.5) * 100) / 100;

  return { next, int, pick, weighted, skewedAmount };
};

export type Random = ReturnType<typeof createRandom>;
