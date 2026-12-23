import { describe, expect, it } from "vitest";

import { hourIn, weekdayIn } from "./clock";
import { BEDTIME, isAsleep, isClosing, lightAt, skyColors } from "./daylight";

const SUNRISE = 8.7;
const SUNSET = 16.9;

describe("bedtime", () => {
  it("is 2:20 AM, until sunrise", () => {
    expect(BEDTIME).toBeCloseTo(2 + 20 / 60);
    expect(isAsleep(2.32, SUNRISE)).toBe(false);
    expect(isAsleep(2.34, SUNRISE)).toBe(true);
    expect(isAsleep(SUNRISE - 0.01, SUNRISE)).toBe(true);
    expect(isAsleep(SUNRISE, SUNRISE)).toBe(false);
    expect(isAsleep(23, SUNRISE)).toBe(false);
  });

  it("closes a minute or so before, so everyone can leave", () => {
    expect(isClosing(BEDTIME - 60 / 3600, SUNRISE)).toBe(true);
    expect(isClosing(BEDTIME - 80 / 3600, SUNRISE)).toBe(false);
  });
});

describe("lightAt", () => {
  it("is bright at noon and dark at midnight", () => {
    expect(lightAt(12.5, SUNRISE, SUNSET)).toMatchObject({
      darkness: 0,
      isDay: true,
      lamps: 0,
    });
    expect(lightAt(0, SUNRISE, SUNSET)).toMatchObject({
      darkness: 1,
      isDay: false,
      lamps: 1,
    });
  });

  it("turns the lamps off at bedtime", () => {
    expect(lightAt(3, SUNRISE, SUNSET).lamps).toBe(0);
  });

  it("never jumps from one minute to the next", () => {
    for (let minute = 1; minute < 1440; minute += 1) {
      const before = lightAt((minute - 1) / 60, SUNRISE, SUNSET);
      const after = lightAt(minute / 60, SUNRISE, SUNSET);
      expect(Math.abs(after.darkness - before.darkness)).toBeLessThan(0.05);
      expect(Math.abs(after.lamps - before.lamps)).toBeLessThan(0.1);
    }
  });

  it("carries the sun from one side to the other", () => {
    expect(lightAt(SUNRISE, SUNRISE, SUNSET).progress).toBeCloseTo(0);
    expect(
      lightAt((SUNRISE + SUNSET) / 2, SUNRISE, SUNSET).progress
    ).toBeCloseTo(0.5);
  });

  it("greys the sky under clouds", () => {
    const noon = lightAt(12.5, SUNRISE, SUNSET);
    const clear = skyColors(noon, { gray: false, storm: false });
    expect(clear[0]).toBe("#388de8");
    expect(skyColors(noon, { gray: true, storm: false })).not.toEqual(clear);
  });
});

describe("the city's clock", () => {
  const now = new Date("2026-12-22T22:30:36Z");

  it("reads the hour and the day where the city is", () => {
    expect(hourIn("Europe/Paris", now)).toBeCloseTo(23.51);
    expect(hourIn("Asia/Phnom_Penh", now)).toBeCloseTo(5.51);
    // Tuesday night in Paris is already Wednesday in Phnom Penh
    expect(weekdayIn("Europe/Paris", now)).toBe(1);
    expect(weekdayIn("Asia/Phnom_Penh", now)).toBe(2);
  });
});
