import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WeatherSky } from "@/lib/weather";

import { WeatherIcon } from "./weather-icon";

const SKIES: WeatherSky[] = [
  "clear",
  "mostly-clear",
  "partly-cloudy",
  "overcast",
  "fog",
  "drizzle",
  "rain",
  "showers",
  "snow",
  "thunderstorm",
];

const drawn = (sky: WeatherSky, isDay: boolean) => {
  const svg = render(
    <WeatherIcon isDay={isDay} sky={sky} />
  ).container.querySelector("svg");

  return {
    icon: svg?.dataset.icon,
    strokes: svg?.querySelectorAll("path, circle").length ?? 0,
  };
};

describe("WeatherIcon", () => {
  it("draws every kind of weather, by day and by night", () => {
    for (const sky of SKIES) {
      expect(drawn(sky, true).strokes).toBeGreaterThan(0);
      expect(drawn(sky, false).strokes).toBeGreaterThan(0);
    }
  });

  it("swaps the sun for the moon at night, where there is one", () => {
    expect(drawn("clear", true).icon).toBe("clear-day");
    expect(drawn("clear", false).icon).toBe("clear-night");
    expect(drawn("showers", false).icon).toBe("showers-night");
  });

  it("keeps one icon, day or night, where neither shows", () => {
    expect(drawn("snow", true).icon).toBe("snow");
    expect(drawn("snow", false).icon).toBe("snow");
  });

  it("no longer puts lightning on drizzle", () => {
    expect(drawn("drizzle", true).icon).toBe("drizzle");
    expect(drawn("thunderstorm", true).icon).toBe("thunderstorm");
  });
});
