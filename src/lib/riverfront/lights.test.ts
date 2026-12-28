import { describe, expect, it } from "vitest";

import { glowInParis } from "./lights";

/** Colours of the painting, around the Eiffel Tower */
const GOLD = { b: 120, g: 190, r: 250 };
const DARK_IRON = { b: 40, g: 45, r: 30 };
const PAINTED_SKY = { b: 225, g: 235, r: 190 };
const CHIMNEY_POT = { b: 20, g: 80, r: 200 };
const LEAF = { b: 40, g: 180, r: 190 };

const glowAt = (y: number) => glowInParis({ ...GOLD, x: 1000, y });

describe("the Eiffel Tower at night", () => {
  it("lights all of it, even the day's sky painted between its beams", () => {
    expect(glowInParis({ ...GOLD, x: 997, y: 500 })).toBeGreaterThan(0.9);
    expect(glowInParis({ ...PAINTED_SKY, x: 1015, y: 350 })).toBeGreaterThan(
      0.9
    );
    expect(glowInParis({ ...DARK_IRON, x: 940, y: 530 })).toBeGreaterThan(0.4);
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
