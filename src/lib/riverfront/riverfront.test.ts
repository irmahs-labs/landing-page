import { describe, expect, it } from "vitest";

import { airOf } from "./air";
import type { Art, VendorArt } from "./art";
import { advanceLane } from "./boats";
import { lightAt } from "./daylight";
import sheets from "./sheets.json";
import {
  advanceStand,
  createStand,
  isSelling,
  isServing,
  settleStand,
} from "./vendor";
import { lookOf, planTrip, tripAt, umbrellaAt } from "./walkers";
import { createWorld, REST, settleRiver } from "./world";
import type { Lane, World } from "./world";

const weather = (code: number, more = {}) => ({
  at: 0,
  cond: { en: "", fr: "" },
  rainy: false,
  report: { code, ...more },
  sky: "clear" as const,
  temp: "",
});

const picture = (): Art => document.createElement("canvas");

const worldWith = (day: number, driver?: Art): World => {
  const art: VendorArt = { driver, person: picture(), stall: picture() };

  const world = createWorld(
    "paris",
    {
      background: new Image(),
      boats: [],
      foreground: new Image(),
      trees: [],
      water: new Image(),
    },
    { flight: [], perched: [] },
    {
      air: airOf(weather(0)),
      asleep: false,
      closed: false,
      light: lightAt(12, 8, 17),
      moon: 0,
    }
  );

  world.stand = createStand(art, day);

  return world;
};

const run = (world: World, seconds: number) => {
  for (let i = 0; i < seconds * 25; i += 1) {
    world.step = 0.04;
    world.time += 0.04;
    advanceStand(world);
  }
};

describe("airOf", () => {
  it("knows rain, storms and snow by their code", () => {
    expect(airOf(weather(61))).toMatchObject({ snow: false, wet: true });
    expect(airOf(weather(95))).toMatchObject({ storm: true, wet: true });
    expect(airOf(weather(75))).toMatchObject({ snow: true, wet: false });
    expect(airOf(weather(0))).toMatchObject({ view: 1, wet: false });
  });

  it("blows the way the wind goes: from the west, to the right", () => {
    expect(airOf(weather(0, { windFrom: 270 })).side).toBe(1);
    expect(airOf(weather(0, { windFrom: 90 })).side).toBe(-1);
  });

  it("gets stronger from light to heavy, of every kind", () => {
    const amounts = (...codes: number[]) =>
      codes.map((code) => airOf(weather(code, { rain: 2 })).amount);

    for (const kind of [
      amounts(51, 53, 55),
      amounts(61, 63, 65),
      amounts(80, 81, 82),
      amounts(71, 73, 75),
      amounts(95, 96, 99),
    ]) {
      expect(kind).toEqual(kind.toSorted((a, b) => a - b));
      expect(new Set(kind).size).toBe(3);
    }

    // Whatever the rain gauge says, the worst storm flashes the most
    const [mild, worst] = [95, 99].map((code) =>
      airOf(weather(code, { rain: 0.5 }))
    );

    expect(worst?.lull).toBeLessThan(mild?.lull ?? 0);
    expect(worst?.hail).toBeGreaterThan(airOf(weather(96)).hail);
    expect(worst?.hailSize).toBeGreaterThan(airOf(weather(96)).hailSize);
  });

  it("starts with a few clouds until the weather is known", () => {
    expect(airOf(undefined)).toMatchObject({ gray: false, wet: false });
  });
});

describe("the vendor", () => {
  it.each([
    ["a stall", undefined],
    ["a vehicle", picture()],
  ])("with %s arrives, sells, and leaves when it rains", (_, driver) => {
    const world = worldWith(4, driver);
    // The bank starts out empty
    expect(isSelling(world)).toBe(false);
    run(world, 60);
    const { stand } = world;
    expect(stand?.x).toBe(0);
    // Away from the stall now and then: open again within a minute
    let open = false;

    for (let i = 0; i < 60 && !open; i += 1) {
      run(world, 1);
      open = isSelling(world);
    }

    expect(open).toBe(true);
    world.closed = true;
    expect(isSelling(world)).toBe(false);
    run(world, 3);
    // Packing up, not vanishing
    expect(stand?.x).toBeLessThan(500);
    run(world, 60);
    expect(stand?.x).toBeGreaterThan(900);
    world.closed = false;
    run(world, 60);
    expect(stand?.x).toBe(0);
  });

  it("faces a customer for as long as they stay", () => {
    const { stand } = worldWith(0);

    if (stand) {
      expect(isServing(stand, 10)).toBe(false);
      stand.saleAt = 10;
      expect(isServing(stand, 10)).toBe(true);
      expect(isServing(stand, 10 + REST - 0.1)).toBe(true);
      expect(isServing(stand, 10 + REST)).toBe(false);
    }
  });

  it("stands in place at once when nothing may move", () => {
    const { stand } = worldWith(0);

    if (stand) {
      settleStand(stand, false);
      expect(stand).toMatchObject({ offset: 0, x: 0 });
      settleStand(stand, true);
      expect(stand.x).toBeGreaterThan(900);
    }
  });
});

describe("the boats", () => {
  const timing = { duration: 47, pause: 7 };

  it("sail off in the rain, and none sets out until it stops", () => {
    const lane: Lane = { boat: 0, start: 0 };
    advanceLane(lane, timing, { closed: true, time: 20 });
    // Still crossing
    expect(lane).toEqual({ boat: 0, start: 0 });
    advanceLane(lane, timing, { closed: true, time: 47 });
    expect(lane.start).toBeNull();
    advanceLane(lane, timing, { closed: false, time: 90 });
    expect(lane).toEqual({ boat: 2, start: 97 });
  });

  it("are off the river in the rain when nothing moves, and back after", () => {
    const world = worldWith(1);
    const starts = () => world.lanes.map(({ start }) => start);
    const dry = starts();
    expect(dry).not.toContain(null);
    settleRiver({ ...world, closed: true });
    expect(starts()).toEqual([null, null]);
    expect(world.flock.roosts.every(({ away }) => away === 1)).toBe(true);
    settleRiver(world);
    expect(starts()).toEqual(dry);
    expect(world.flock.roosts.every(({ away }) => away === 0)).toBe(true);
  });
});

describe("the walkers", () => {
  it("stop once on the way, then walk off the far side", () => {
    for (let seed = 0; seed < 120; seed += 1) {
      const start = (seed * 131) % 1672;
      const trip = planTrip("paris", seed, start, 10);
      const later = tripAt(trip, 10 + 1700 / trip.speed + REST);
      expect(trip.direction).toBe(start < 836 ? 1 : -1);
      expect(later.x < 0 || later.x > 1672).toBe(true);

      if (trip.arrival !== Infinity) {
        const stop = tripAt(trip, 10 + trip.arrival + 1);
        expect(stop).toMatchObject({ state: trip.activity, x: trip.target });
      }
    }
  });

  it("do different things, in every outfit, with all twenty faces", () => {
    const seeds = Array.from({ length: 60 }, (_, i) => i);
    const looks = seeds.map((seed) => lookOf("phnom-penh", seed));

    const doing = seeds.map(
      (seed) => planTrip("phnom-penh", seed, 200, 0).activity
    );

    expect(new Set(looks.map(({ outfit }) => outfit)).size).toBe(3);
    expect(new Set(looks.map(({ person }) => person)).size).toBe(20);
    expect(new Set(doing).size).toBeGreaterThanOrEqual(7);
  });
});

describe("the umbrellas", () => {
  const time = 100;

  const openAt = (dry: number, code = 0) =>
    [0, 1, 2, 3, 4].map((seed) =>
      umbrellaAt({ bornAt: 50, seed }, { air: airOf(weather(code)), dry, time })
    );

  it("are all up in the rain, and close one after another once it stops", () => {
    expect(openAt(0, 63)).toEqual([1, 1, 1, 1, 1]);
    expect(openAt(0)).toEqual([1, 1, 1, 1, 1]);
    const midway = openAt(0.9);
    expect(midway).toEqual(midway.toSorted((a, b) => a - b));
    expect(midway[0]).toBe(0);
    expect(midway[4]).toBe(1);
    expect(openAt(2.5)).toEqual([0, 0, 0, 0, 0]);
  });

  it("stay at home with whoever comes after the rain", () => {
    const air = airOf(weather(0));
    expect(umbrellaAt({ bornAt: 99.8, seed: 4 }, { air, dry: 0.5, time })).toBe(
      0
    );
    expect(openAt(Infinity)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("the pictures", () => {
  it("are all on their sheets", () => {
    const cells = new Map(Object.entries(sheets.sheets));
    expect(cells.get("pigeons")).toHaveLength(145);
    expect(cells.get("flight")).toHaveLength(9);

    for (const city of ["paris", "phnom-penh"] as const) {
      expect(cells.get(`${city}/boats`)).toHaveLength(5);
      expect(cells.get(`${city}/trees`)).toHaveLength(
        sheets.trees[city].length
      );
      expect(cells.get(`walkers/${city}-casual`)).toHaveLength(80);

      for (let day = 0; day < 7; day += 1) {
        expect(
          cells.get(`${city}/vendor-${day}`)?.length
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
