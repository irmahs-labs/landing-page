import { describe, expect, it } from "vitest";

import { advanceFlock, createFlock, settleFlock, startle } from "./roosts";
import type { Flock } from "./roosts";

const STEP = 0.1;

/** Lets time go by, and says who was on its feet at each moment */
const watch = (flock: Flock, from: number, seconds: number, closed = false) =>
  Array.from({ length: seconds / STEP }, (_, i) => {
    const time = from + (i + 1) * STEP;
    advanceFlock(flock, { closed, step: STEP, time });

    return flock.roosts.map(({ away, bird }) => ({ away, bird }));
  });

describe("the pigeons' roosts", () => {
  it("never hold the same pigeon twice at once, over half an hour", () => {
    const flock = createFlock(false);
    const seen = new Set<number>();

    for (const moment of watch(flock, 0, 1800)) {
      const birds = moment.map(({ bird }) => bird);
      expect(new Set(birds).size).toBe(birds.length);

      for (const bird of birds) {
        seen.add(bird);
      }
    }

    // They come and go by themselves
    expect(seen.size).toBeGreaterThan(flock.roosts.length);
  });

  it("see one off when it is caught, then another in its place", () => {
    const flock = createFlock(false);
    const [first] = flock.roosts;
    const before = first?.bird;

    if (first) {
      startle(first, 0);
    }

    expect(watch(flock, 0, 5).at(-1)?.[0]).toEqual({ away: 1, bird: before });
    const after = watch(flock, 5, 25).at(-1)?.[0];
    expect(after?.away).toBe(0);
    expect(after?.bird).not.toBe(before);
  });

  it("empty when the rain comes, and fill again once it has gone", () => {
    const flock = createFlock(false);
    expect(
      watch(flock, 0, 10, true)
        .at(-1)
        ?.every(({ away }) => away === 1)
    ).toBe(true);

    // Long enough for their own time to go to have passed
    watch(flock, 10, 200, true);

    expect(
      watch(flock, 210, 10)
        .at(-1)
        ?.every(({ away }) => away === 0)
    ).toBe(true);
  });

  it("change hands at once when nothing moves", () => {
    const flock = createFlock(true);
    expect(flock.roosts.every(({ away }) => away === 1)).toBe(true);
    settleFlock(flock, false);
    const [first] = flock.roosts;
    const before = first?.bird;

    if (first) {
      startle(first, 0);
    }

    settleFlock(flock, false);
    expect(first).toMatchObject({ away: 0, leaving: false });
    expect(first?.bird).not.toBe(before);
  });
});
