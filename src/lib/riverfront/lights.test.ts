import { describe, expect, it } from "vitest";

import { glowInParis } from "./lights";

/** Colours of the painting, around the Eiffel Tower */
const GOLD = { b: 120, g: 190, r: 250 };
const GREEN_IRON = { b: 98, g: 150, r: 138 };
const CHIMNEY_POT = { b: 20, g: 80, r: 200 };
const LEAF = { b: 40, g: 180, r: 190 };

const glowAt = (y: number) => glowInParis({ ...GOLD, x: 1000, y });

describe("the Eiffel Tower at night", () => {
  it("lights the iron, even where it is painted green", () => {
    expect(glowInParis({ ...GOLD, x: 997, y: 500 })).toBeGreaterThan(0.9);
    expect(glowInParis({ ...GREEN_IRON, x: 940, y: 480 })).toBeGreaterThan(0.2);
  });

  it("leaves the roofs and trees in front of it in the dark", () => {
    expect(glowInParis({ ...CHIMNEY_POT, x: 958, y: 557 })).toBe(0);
    expect(glowInParis({ ...LEAF, x: 1048, y: 551 })).toBe(0);
    expect(glowInParis({ ...LEAF, x: 1077, y: 549 })).toBe(0);
  });

  it("fades behind the roofs instead of stopping on a line", () => {
    expect(glowAt(555)).toBeGreaterThan(glowAt(559));
    expect(glowAt(559)).toBeGreaterThan(glowAt(562));
    expect(glowAt(562)).toBeLessThan(0.1);
  });
});
