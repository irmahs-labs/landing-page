import { describe, expect, it } from "vitest";

import { windOf } from "./wind";

const from = (degrees: number) =>
  windOf({ code: 0, wind: 12, windFrom: degrees }, "en")?.point;

const spoken = (
  language: "en" | "fr",
  report: { wind: number; windFrom?: number }
) => windOf({ code: 0, ...report }, language)?.spoken.replace("\u00A0", " ");

describe("windOf", () => {
  it("picks the nearest of the eight directions", () => {
    expect(from(45)).toBe(1);
    expect(from(253)).toBe(6);
    expect(from(225)).toBe(5);
  });

  it("comes back round to the north", () => {
    expect(from(5)).toBe(0);
    expect(from(350)).toBe(0);
    expect(from(360)).toBe(0);
  });

  it("rounds the speed", () => {
    expect(windOf({ code: 0, wind: 11.9 }, "en")?.speed).toBe("12\u00A0km/h");
  });

  it("is spelled out for a screen reader", () => {
    const wind = { wind: 12, windFrom: 270 };
    expect(spoken("en", wind)).toBe("Wind from the west, 12 km/h");
    expect(spoken("fr", wind)).toBe("Vent d’ouest, 12 km/h");
  });

  it("leaves out what isn't known", () => {
    expect(spoken("en", { wind: 12 })).toBe("Wind, 12 km/h");
    expect(
      windOf({ code: 0, wind: 0.2, windFrom: 90 }, "en")?.point
    ).toBeNull();
    expect(windOf({ code: 0 }, "en")).toBeNull();
    expect(windOf(undefined, "en")).toBeNull();
  });
});
