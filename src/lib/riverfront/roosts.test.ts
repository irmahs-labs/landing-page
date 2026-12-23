import { describe, expect, it } from "vitest";

import { PIGEONS } from "@/lib/pigeons";

import {
  advanceFlock,
  createFlock,
  keepCaught,
  settleFlock,
  startle,
} from "./roosts";
import type { Flock } from "./roosts";

const STEP = 0.1;

/** Lets time go by, and says who was on its feet at each moment */
const watch = (flock: Flock, from: number, seconds: number, closed = false) =>
  Array.from({ length: seconds / STEP }, (_, i) => {
    const time = from + (i + 1) * STEP;
    advanceFlock(flock, { closed, step: STEP, time });

    return flock.roosts.map(({ away, bird }) => ({ away, bird }));
  });

/** A collection with all but the first few */
const allBut = (n: number) => new Set([...PIGEONS.keys()].slice(n));

describe("the pigeons' roosts", () => {
  it("never hold the same pigeon twice at once, over half an hour", () => {
    const flock = createFlock(false);
    const seen = new Set<number | null>();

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

  it("never see one again once it is in the collection", () => {
    const flock = createFlock(false);
    const [first, second] = flock.roosts;
    const pressed = first?.bird ?? -1;
    // Caught in the other city, say
    const elsewhere = second?.bird ?? -1;

    if (first) {
      startle(first, 0);
    }

    keepCaught(flock, new Set([pressed, elsewhere]), 0);
    // The one pressed is still flying off, the other has given its place up
    expect(first).toMatchObject({ bird: pressed, leaving: true });
    expect(second?.away).toBe(0);
    expect(second?.bird).not.toBe(elsewhere);

    for (const moment of watch(flock, 0, 1800).slice(300)) {
      for (const { bird } of moment) {
        expect([pressed, elsewhere]).not.toContain(bird);
      }
    }
  });

  it("stay empty when there aren't enough left to come", () => {
    const flock = createFlock(false);

    keepCaught(flock, allBut(1), 0);
    // Only one is left: it comes and goes, alone
    const alone = watch(flock, 0, 1800);
    expect(
      alone.every((moment) => moment.filter(({ away }) => away < 1).length <= 1)
    ).toBe(true);
    expect(alone.some((moment) => moment.some(({ away }) => away === 0))).toBe(
      true
    );

    keepCaught(flock, allBut(0), 1800);
    settleFlock(flock, false);
    expect(
      watch(flock, 1800, 300)
        .flat()
        .every(({ away, bird }) => away === 1 && bird === null)
    ).toBe(true);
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
