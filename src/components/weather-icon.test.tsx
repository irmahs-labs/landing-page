import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WeatherSky } from "@/lib/weather";

import { WeatherIcon } from "./weather-icon";

const SUN = "#f2d27a";
const MOON = "#fff3cf";
const CLOUD = "#f7f8de";
const RAIN = "#4a7fc0";
const BOLT = "#f0675c";
const WHITE = "#ffffff";

/** The x of every point a path goes through, its numbers taken in pairs */
const xs = (d: string) =>
  (d.match(/-?\d+(?:\.\d+)?/gu) ?? [])
    .map(Number)
    .filter((_, i) => i % 2 === 0);

/** True when every line of a path runs flat: fog's mist, not a snowflake */
const flat = (d: string) =>
  [...d.matchAll(/M\s*\S+\s+(?<from>\S+)\s+L\s*\S+\s+(?<to>\S+)/gu)].every(
    ({ groups }) => groups?.from === groups?.to
  );

/** One word for each part of a drawing, so a test reads like the picture */
const part = (el: Element) => {
  const fill = el.getAttribute("fill");
  const d = el.getAttribute("d") ?? "";

  const stroke =
    el.getAttribute("stroke") ?? el.parentElement?.getAttribute("stroke");

  if (fill === SUN) {
    return "sun";
  }

  if (fill === MOON) {
    // The moon is curves; the star beside it is drawn in quadratics
    return d.includes("Q") ? "star" : "moon";
  }

  if (fill === CLOUD) {
    // The small cloud sits in the right half, beside a big sun or moon
    return Math.min(...xs(d)) > 8 ? "small cloud" : "cloud";
  }

  if (fill === RAIN) {
    return "drop";
  }

  if (fill === BOLT) {
    return "bolt";
  }

  if (stroke === RAIN) {
    return "drizzle";
  }

  if (stroke === WHITE) {
    return flat(d) ? "mist" : "flake";
  }

  // The sun's rays are plain outline; the other outlines frame a light line
  return el.hasAttribute("stroke-width") ? null : "rays";
};

const drawing = (sky: WeatherSky, isDay: boolean) => {
  const svg = render(
    <WeatherIcon isDay={isDay} sky={sky} />
  ).container.querySelector("svg");

  return [...(svg?.querySelectorAll("path, circle") ?? [])]
    .flatMap((el) => part(el) ?? [])
    .toSorted();
};

describe("WeatherIcon", () => {
  it.each<[WeatherSky, string[], string[]]>([
    ["clear", ["rays", "sun"], ["moon", "star"]],
    ["mostly-clear", ["rays", "small cloud", "sun"], ["moon", "small cloud"]],
    ["partly-cloudy", ["cloud", "rays", "sun"], ["cloud", "moon"]],
    [
      "showers",
      ["cloud", "drop", "drop", "drop", "rays", "sun"],
      ["cloud", "drop", "drop", "drop", "moon"],
    ],
  ])(
    "draws %s with the sun by day and the moon by night",
    (sky, day, night) => {
      expect(drawing(sky, true)).toEqual(day);
      expect(drawing(sky, false)).toEqual(night);
    }
  );

  it.each<[WeatherSky, string[]]>([
    ["overcast", ["cloud", "cloud"]],
    ["fog", ["cloud", "mist"]],
    ["drizzle", ["cloud", "drizzle"]],
    ["rain", ["cloud", "drop", "drop", "drop"]],
    ["snow", ["cloud", "flake", "flake"]],
    ["thunderstorm", ["bolt", "cloud", "drop", "drop"]],
  ])("draws %s the same by day and by night", (sky, parts) => {
    expect(drawing(sky, true)).toEqual(parts);
    expect(drawing(sky, false)).toEqual(parts);
  });
});
