import { describe, expect, it } from "vitest";

import {
  leftToday,
  newestOf,
  PER_DAY,
  readCollection,
  withPigeon,
  writeCollection,
  writeToday,
} from "./pigeon-collection";

const EMPTY = readCollection(null);

describe("the pigeon collection", () => {
  it("keeps when and where a pigeon was first caught, and counts the rest", () => {
    const once = withPigeon(EMPTY, "blue-bar", { at: 10, city: "paris" });
    const twice = withPigeon(once, "blue-bar", { at: 20, city: "phnom-penh" });
    expect(EMPTY.size).toBe(0);
    expect(twice.get("blue-bar")).toEqual({ at: 10, city: "paris", times: 2 });
  });

  it("is the same once saved and read again", () => {
    const caught = withPigeon(
      withPigeon(EMPTY, "white", { at: 30, city: "phnom-penh" }),
      "blue-bar",
      { at: 10, city: "paris" }
    );

    const again = readCollection(writeCollection(caught));
    expect(new Map(again)).toEqual(new Map(caught));
    expect(newestOf(again)).toBe("white");
  });

  it("leaves out what isn't a pigeon, and starts afresh from nonsense", () => {
    const mixed = [
      "blue-bar 1 paris 1",
      "brown 1 paris 1",
      "white 1 atlantis 1",
      "blue-check soon paris 1",
      "blue-pied 1 paris",
    ].join(",");

    expect([...readCollection(mixed).keys()]).toEqual(["blue-bar"]);

    for (const saved of ["", "nonsense", "null", ",,", "3"]) {
      expect(readCollection(saved).size).toBe(0);
    }

    expect(newestOf(EMPTY)).toBeNull();
  });
});

describe("the day's catches", () => {
  const evening = new Date(2026, 11, 23, 23, 59);

  it("allow two, and two more once it is midnight", () => {
    expect(PER_DAY).toBe(2);
    expect(leftToday(null, evening)).toBe(2);
    expect(leftToday(writeToday(1, evening), evening)).toBe(1);
    expect(leftToday(writeToday(0, evening), evening)).toBe(0);
    expect(
      leftToday(writeToday(0, evening), new Date(2026, 11, 24, 0, 0))
    ).toBe(2);
  });

  it("make nothing of nonsense", () => {
    for (const saved of ["", "nonsense", "2026-12-23", "2026-12-23 -5"]) {
      expect(leftToday(saved, evening)).toBe(2);
    }

    expect(leftToday("2026-12-23 99", evening)).toBe(0);
  });
});
