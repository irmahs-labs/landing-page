import { describe, expect, it } from "vitest";

import { FESTIVALS } from "./festivals";
import {
  CALENDARS,
  DEFAULT_CALENDARS,
  calendarsFrom,
  toggleCalendar,
} from "./groups";

describe("the calendars", () => {
  it("offers every festival group, and not the Moon, which is always on", () => {
    const ids = new Set<string>(CALENDARS.map((calendar) => calendar.id));

    expect(ids.has("moon")).toBe(false);

    for (const festival of FESTIVALS) {
      expect(ids.has(festival.group)).toBe(true);
    }
  });

  it("starts with those for everyone, and reads back what was picked", () => {
    expect(calendarsFrom(null)).toEqual(["cultural", "commercial"]);
    // Every one taken off, which isn't the same as never having picked
    expect(calendarsFrom("[]")).toEqual([]);
    // "moon" was a pick before it was always on
    expect(calendarsFrom(JSON.stringify(["moon", "islamic"]))).toEqual([
      "islamic",
    ]);
  });

  it("drops what it doesn't know, and falls back on anything unreadable", () => {
    expect(calendarsFrom(JSON.stringify(["jewish", "atlantis"]))).toEqual([
      "jewish",
    ]);
    expect(calendarsFrom("{not json")).toEqual(DEFAULT_CALENDARS);
    expect(calendarsFrom(JSON.stringify({ calendars: ["jewish"] }))).toEqual(
      DEFAULT_CALENDARS
    );
  });

  it("turns the calendars there were before into where their festivals are now", () => {
    expect(
      calendarsFrom(JSON.stringify(["east-asia", "south-asia", "christian"]))
    ).toEqual(["christian", "hindu", "region-asia"]);
    expect(calendarsFrom(JSON.stringify(["africa"]))).toEqual([
      "orthodox",
      "region-africa",
      "cultural",
    ]);
  });

  it("adds and removes, keeping the offered order", () => {
    expect(toggleCalendar(["islamic"], "cultural")).toEqual([
      "islamic",
      "cultural",
    ]);
    expect(toggleCalendar(["cultural"], "islamic")).toEqual([
      "islamic",
      "cultural",
    ]);
    expect(toggleCalendar(["islamic", "cultural"], "islamic")).toEqual([
      "cultural",
    ]);
  });
});
