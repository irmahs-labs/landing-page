import { describe, expect, it } from "vitest";

import { MOODS } from "./moods";
import type { MoodId } from "./moods";
import { SCENE_H, SCENE_W, songFrame, STORY } from "./pixel-songs";

const story = (mood: MoodId) =>
  Array.from({ length: STORY }, (_, i) => songFrame(mood, i));

/** How many pixels of a colour are left of Tokkae, clear of the mic and notes */
const beside = (mood: MoodId, frame: number, key: string) =>
  songFrame(mood, frame)
    .slice(0, 14)
    .flatMap((row) => row.slice(0, 7).split(""))
    .filter((ch) => ch === key).length;

describe("Tokkae's pixel songs", () => {
  it.each(MOODS.map(({ id }) => id))(
    "draw %s on one grid of known colours, and loop",
    (id) => {
      for (const rows of story(id)) {
        expect(rows).toHaveLength(SCENE_H);

        for (const row of rows) {
          expect(row).toHaveLength(SCENE_W);
          expect(row).toMatch(/^[.OWbdgkprwx]+$/u);
        }
      }

      expect(songFrame(id, STORY)).toEqual(songFrame(id, 0));
    }
  );

  it("go from fire to a thunderstorm when she is angry", () => {
    expect(beside("angry", 0, "r")).toBeGreaterThan(10);
    expect(beside("angry", 0, "k")).toBe(0);
    expect(beside("angry", 17, "r")).toBe(0);
    expect(beside("angry", 17, "k")).toBeGreaterThan(10);
    expect(beside("angry", 17, "O")).toBeGreaterThan(5);
  });

  it("go from tears to a thunderstorm when she is sad", () => {
    expect(beside("sad", 0, "O")).toBe(0);
    expect(beside("sad", 15, "O")).toBeGreaterThan(5);
    expect(beside("sad", 15, "k")).toBeGreaterThan(beside("sad", 0, "k"));
  });

  it("go from a rainbow to butterflies when she is happy", () => {
    // Only the rainbow has green, and only the butterflies are black
    expect(beside("happy", 0, "d")).toBeGreaterThan(0);
    expect(beside("happy", 0, "k")).toBe(0);
    expect(beside("happy", 20, "d")).toBe(0);
    expect(beside("happy", 20, "k")).toBeGreaterThan(4);
  });

  it("go from hearts to balloons to red birds when she is in love", () => {
    // Balloons are pink, and the birds have gold beaks
    expect(beside("love", 0, "r")).toBeGreaterThan(5);
    expect(beside("love", 0, "p")).toBe(0);
    expect(beside("love", 12, "p")).toBeGreaterThan(10);
    expect(beside("love", 12, "O")).toBe(0);
    expect(beside("love", 16, "O")).toBeGreaterThan(0);
  });
});
