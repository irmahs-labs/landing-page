import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { COLLECTION_ORDER, PIGEONS, pickPigeon, RARITIES } from "./pigeons";
import type { Rarity } from "./pigeons";
import sheets from "./riverfront/sheets.json";

const FLOCK = [
  "Ash red - Barless",
  "Ash red - Bar",
  "Ash red - Check",
  "Ash red - T-check",
  "Ash red - Spread",
  "Ash red - Pied",
  "Ash red - Grizzle",
];

describe("PIGEONS", () => {
  it("are as many, and in the same order, as on the scene's sheet", () => {
    expect(PIGEONS).toHaveLength(sheets.sheets.pigeons.length);
    expect(new Set(PIGEONS.map(({ id }) => id)).size).toBe(PIGEONS.length);
    expect(PIGEONS.slice(0, 7).map(({ id }) => id)).toEqual(
      FLOCK.map((name) => name.toLowerCase().replaceAll(/[^a-z]+/gu, "-"))
    );
    expect(PIGEONS.at(-1)?.id).toBe("white");
  });

  it("has the same 24 patterns and the right flight frames for every colour", () => {
    const patterns = PIGEONS.slice(0, 19).map(({ id }) =>
      id.slice("ash-red-".length)
    );

    const colors = [
      "ash-red",
      "blue",
      "brown",
      "dilute-ash-red",
      "dilute-blue",
      "dilute-brown",
    ];

    expect(PIGEONS.slice(0, -1).map(({ id }) => id)).toEqual(
      colors.flatMap((color) => [
        ...patterns.map((pattern) => `${color}-${pattern}`),
        ...colors.flatMap((mark) =>
          mark === color ? [] : [`${color}-${mark}-almond`]
        ),
      ])
    );
    expect(PIGEONS.map(({ flight }) => flight)).toEqual([
      ...[2, 0, 2, 1, 0, 2].flatMap((family) =>
        Array.from({ length: 24 }, () => family)
      ),
      1,
    ]);
  });

  it("each have a picture", () => {
    for (const { id } of PIGEONS) {
      expect(existsSync(path.join("public/pigeons", `${id}.webp`))).toBe(true);
    }
  });

  it("are as rare as their pattern, whatever their colour", () => {
    const rarities = new Map(
      PIGEONS.map(({ pattern, rarity }) => [pattern, rarity])
    );

    for (const { pattern, rarity } of PIGEONS) {
      expect(rarity).toBe(rarities.get(pattern));
    }

    const patternsOf = (rarity: Rarity) =>
      [...rarities].flatMap(([id, level]) => (level === rarity ? [id] : []));

    expect(Object.fromEntries(RARITIES.map((r) => [r, patternsOf(r)]))).toEqual(
      {
        common: ["bar", "check", "grizzle", "almond", "dirty"],
        epic: ["barless", "pied", "indigo", "opal"],
        legendary: ["white"],
        rare: [
          "white-stencil",
          "white-head",
          "white-tail",
          "white-wings",
          "white-middle",
        ],
        uncommon: ["t-check", "spread", "bronze-stencil", "smoky", "mottle"],
      }
    );
    // Whatever the colour of its flecks
    expect(PIGEONS.filter(({ pattern }) => pattern === "almond")).toHaveLength(
      36
    );
  });

  it("go from common to legendary on the board, a pattern to a row", () => {
    const levels = COLLECTION_ORDER.map(({ rarity }) =>
      RARITIES.indexOf(rarity)
    );

    expect(new Set(COLLECTION_ORDER)).toEqual(new Set(PIGEONS));
    expect(levels).toEqual(levels.toSorted((a, b) => a - b));

    for (let row = 0; row < 24; row += 1) {
      const cells = COLLECTION_ORDER.slice(row * 6, row * 6 + 6);
      expect(new Set(cells.map(({ pattern }) => pattern)).size).toBe(1);
    }
  });
});

describe("pickPigeon", () => {
  /** Picks spread evenly over all that chance can say */
  const landings = 20_000;

  const picks = Array.from({ length: landings }, (_, i) =>
    pickPigeon(new Set(), () => (i + 0.5) / landings)
  );

  const seen = (pattern: string) =>
    picks.filter((i) => i !== null && PIGEONS[i]?.pattern === pattern).length /
    landings;

  it("brings every pigeon", () => {
    expect(new Set(picks).size).toBe(PIGEONS.length);
  });

  it("brings a pattern less often the rarer it is, and white least of all", () => {
    // One pattern of each rarity
    const each = ["bar", "spread", "white-head", "opal", "white"].map(seen);
    expect(each).toEqual(each.toSorted((a, b) => b - a));
    expect(new Set(each).size).toBe(each.length);
    expect(seen("white")).toBeCloseTo(0.005);
    // In 36 kinds, but no more often than the others of its rarity
    expect(seen("almond")).toBeCloseTo(seen("bar"));
  });

  it("never brings one that is taken, and none once they all are", () => {
    const all = new Set(PIGEONS.keys());
    const there = new Set([...all].filter((i) => i !== 20));

    for (const chance of [0, 0.3, 0.999]) {
      expect(pickPigeon(there, () => chance)).toBe(20);
      expect(pickPigeon(new Set([0, 7]), () => chance)).not.toBe(0);
      expect(pickPigeon(all, () => chance)).toBeNull();
    }
  });
});
