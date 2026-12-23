import { describe, expect, it } from "vitest";

import { swellAt } from "./dock";

const ICON = 58;
const GAP = 12;
const MIDDLES = Array.from({ length: 7 }, (_, i) => 43 + i * (ICON + GAP));

/** Where every icon starts and ends with the cursor at `x` */
const iconsAt = (x: number, amount = 1) =>
  MIDDLES.map((middle) => {
    const { scale, shift } = swellAt(middle - x, amount);
    const half = (ICON * scale) / 2;

    return { end: middle + shift + half, start: middle + shift - half };
  });

describe("swellAt", () => {
  it("leaves a dock at rest alone", () => {
    expect(swellAt(20, 0)).toEqual({ scale: 1, shift: 0 });
  });

  it("swells the icon under the cursor the most, and the far ones not at all", () => {
    expect(swellAt(0, 1)).toEqual({ scale: 1.75, shift: 0 });
    expect(swellAt(70, 1).scale).toBeGreaterThan(1.3);
    expect(swellAt(70, 1).scale).toBeLessThan(1.75);
    expect(swellAt(300, 1).scale).toBeCloseTo(1);
  });

  it("pushes both sides away alike, and no further once past its reach", () => {
    expect(swellAt(-70, 1).shift).toBeCloseTo(-swellAt(70, 1).shift);
    expect(swellAt(400, 1).shift).toBeCloseTo(swellAt(200, 1).shift);
  });

  it("keeps the icons apart, and the one pointed at under the cursor", () => {
    for (let x = 0; x <= 506; x += 3) {
      const icons = iconsAt(x);

      for (const [i, icon] of icons.entries()) {
        const next = icons[i + 1];
        const middle = MIDDLES[i] ?? 0;

        if (next) {
          expect(next.start - icon.end).toBeGreaterThan(GAP - 2);
        }

        // But for the last pixel or two of its edges
        if (Math.abs(x - middle) <= ICON / 2 - 2) {
          expect(icon.start).toBeLessThanOrEqual(x);
          expect(icon.end).toBeGreaterThanOrEqual(x);
        }
      }
    }
  });
});
