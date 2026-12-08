import { describe, expect, it } from "vitest";

import { FESTIVALS } from "./festivals";
import {
  CALENDARS,
  DEFAULT_CALENDARS,
  calendarsFrom,
  flagOf,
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

  it("starts with none, and reads back what was added", () => {
    expect(calendarsFrom(null)).toEqual([]);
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

  it("adds and removes, keeping the offered order", () => {
    expect(toggleCalendar(["islamic"], "africa")).toEqual([
      "islamic",
      "africa",
    ]);
    expect(toggleCalendar(["africa"], "islamic")).toEqual([
      "islamic",
      "africa",
    ]);
    expect(toggleCalendar(["islamic", "africa"], "islamic")).toEqual([
      "africa",
    ]);
  });

  it("draws a flag from a country code", () => {
    expect(flagOf("KH")).toBe("🇰🇭");
    expect(flagOf("MX")).toBe("🇲🇽");
  });
});
