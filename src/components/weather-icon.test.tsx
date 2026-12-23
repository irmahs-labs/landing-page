import { existsSync } from "node:fs";
import path from "node:path";

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WeatherSky } from "@/lib/weather";

import { WeatherIcon } from "./weather-icon";

const picture = (sky: WeatherSky, isDay: boolean) =>
  render(<WeatherIcon isDay={isDay} sky={sky} />)
    .container.querySelector("img")
    ?.getAttribute("src") ?? "";

describe("WeatherIcon", () => {
  it.each<WeatherSky>(["clear", "mostly-clear", "partly-cloudy"])(
    "shows %s with the sun by day and the moon by night",
    (sky) => {
      expect(picture(sky, false)).toBe(
        picture(sky, true).replace(".webp", "-night.webp")
      );
    }
  );

  it.each<WeatherSky>([
    "clear",
    "drizzle",
    "fog",
    "mostly-clear",
    "overcast",
    "partly-cloudy",
    "rain",
    "showers",
    "snow",
    "thunderstorm",
  ])("has a picture of %s at any hour", (sky) => {
    for (const isDay of [true, false]) {
      expect(
        existsSync(path.join(process.cwd(), "public", picture(sky, isDay)))
      ).toBe(true);
    }
  });
});
