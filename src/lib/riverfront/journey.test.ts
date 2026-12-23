import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  along,
  bankAt,
  courseTo,
  directionTo,
  HALFWAY,
  hidesAll,
  setSail,
} from "./journey";
import type { Course, SkyLight } from "./journey";

const PAGE = { height: 900, scale: 1, width: 1440 };
const REST = { from: 0, speed: 0 };
const NOON: SkyLight = [["#3b8fe6", "#a9d4fb", "#ffe6c4"], 0];

/** The way at every 16 ms of a course */
const waysOf = (course: Course) =>
  Array.from(
    { length: Math.ceil(course.duration / 16) + 1 },
    (_, i) => along(course, i * 16).way
  );

describe("the clouds between the cities", () => {
  it("come from where the other city is, and leave the page clear", () => {
    expect(directionTo("paris", "phnom-penh")).toBe(1);
    expect(directionTo("phnom-penh", "paris")).toBe(-1);

    for (const direction of [1, -1] as const) {
      const [before, after] = [0, 1].map((way) => bankAt(way, direction, PAGE));

      const [west, east] = direction === 1 ? [after, before] : [before, after];
      expect(west?.right).toBeCloseTo(0);
      expect(east?.left).toBeCloseTo(PAGE.width);
    }
  });

  it("hide the page long enough for the city to change unseen", () => {
    const course = courseTo(1, REST, PAGE);
    const hidden = waysOf(course).filter((way) => hidesAll(way, PAGE));
    expect(hidesAll(HALFWAY, PAGE)).toBe(true);
    expect(hidden.length * 16).toBeGreaterThan(150);
  });

  it("glide at an even pace, without a stop on the way", () => {
    const ways = waysOf(courseTo(1, { from: 0, speed: 0.0004 }, PAGE));
    const steps = ways.slice(1).map((way, i) => way - (ways[i] ?? 0));
    const whole = steps.slice(0, -2);
    expect(Math.min(...whole)).toBeGreaterThan(0);
    expect(Math.max(...whole) / Math.min(...whole)).toBeLessThan(2);
    expect(ways.at(-1)).toBe(1);
  });

  it("carry on from the speed they had, and never overshoot", () => {
    const first = courseTo(HALFWAY, { from: 0, speed: 0.0004 }, PAGE);
    const met = along(first, first.duration * 0.4);
    const next = courseTo(1, { from: met.way, speed: met.speed }, PAGE);
    expect(along(next, 0).way).toBeCloseTo(met.way);
    expect(along(next, 0).speed).toBeCloseTo(met.speed);

    for (const [i, way] of waysOf(next).entries()) {
      expect(way).toBeGreaterThanOrEqual(waysOf(next)[i - 1] ?? 0);
    }
  });

  it("turn round after a little way, and go all the way back", () => {
    const course = courseTo(0, { from: 0.3, speed: 0.0004 }, PAGE);
    const ways = waysOf(course);
    expect(Math.max(...ways)).toBeLessThan(0.38);
    expect(ways.at(-1)).toBe(0);
  });
});

/** Stands in for the browser's own animations, which jsdom doesn't have */
const clock = { now: 0 };
const { animate } = Element.prototype;

class FakeAnimation extends EventTarget {
  startedAt: number | null = clock.now;

  get currentTime() {
    return this.startedAt === null ? null : clock.now - this.startedAt;
  }

  cancel() {
    this.startedAt = null;
  }
}

beforeEach(() => {
  clock.now = 0;
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: () => new FakeAnimation(),
  });
});

afterEach(() => {
  Object.defineProperty(Element.prototype, "animate", {
    configurable: true,
    value: animate,
  });
});

const sail = () => {
  const layer = document.createElement("div");

  const voyage = setSail(layer, {
    colors: [NOON, NOON],
    from: "paris",
    page: PAGE,
    to: "phnom-penh",
  });

  return { layer, voyage };
};

describe("setSail", () => {
  it("waits halfway, hiding everything, until told to go on", () => {
    const { layer, voyage } = sail();
    voyage.aim(HALFWAY);
    clock.now += 20_000;
    expect(voyage.hides()).toBe(true);
    expect(voyage.arrived()).toBe(false);

    voyage.aim(1);
    clock.now += 20_000;
    expect(voyage.arrived()).toBe(true);
    expect(voyage.hides()).toBe(false);

    voyage.end();
    expect(layer.childElementCount).toBe(0);
  });

  it("goes back when asked to on the way", () => {
    const { voyage } = sail();
    voyage.aim(1);
    clock.now += 500;
    voyage.aim(0);
    expect(voyage.arrived()).toBe(false);
    clock.now += 20_000;
    expect(voyage.arrived()).toBe(true);
  });

  it("keeps hiding everything when the page turns while it waits", () => {
    const { voyage } = sail();
    voyage.aim(HALFWAY);
    clock.now += 20_000;
    voyage.fit({ height: 1440, scale: 1.5, width: 900 });
    expect(voyage.hides()).toBe(true);
  });
});
