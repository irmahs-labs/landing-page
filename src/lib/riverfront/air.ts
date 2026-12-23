import type { Weather, WeatherReport } from "@/lib/weather";

import { clamp } from "./math";

/** What the weather does to the scene */
export interface Air {
  /** How hard it rains or snows, 0–1 */
  amount: number;
  /** Clouds over the sky, 0–100 */
  cover: number;
  drizzle: boolean;
  /** Freezing rain or fog, which leaves ice on the bank */
  frozen: boolean;
  /** Snow falling as grains */
  grain: boolean;
  gray: boolean;
  gust: number;
  /** How many hailstones, and their radius */
  hail: number;
  hailSize: number;
  haze: number;
  /** Seconds from one flash of lightning to the next, in a storm */
  lull: number;
  showers: boolean;
  /** Where the wind blows along the river: 1 is left to right */
  side: -1 | 1;
  snow: boolean;
  /** Snow on the ground, in metres */
  snowDepth: number;
  /** Wind, in km/h */
  speed: number;
  storm: boolean;
  /** The sun or the moon can be seen, 0–1 */
  view: number;
  wet: boolean;
}

/** How hard it falls, by Open-Meteo's weather code */
const AMOUNTS = new Map([
  [51, 0.14],
  [53, 0.23],
  [55, 0.34],
  [56, 0.18],
  [57, 0.32],
  [61, 0.38],
  [63, 0.62],
  [65, 1],
  [66, 0.45],
  [67, 0.94],
  [71, 0.25],
  [73, 0.5],
  [75, 0.95],
  [77, 0.42],
  [80, 0.4],
  [81, 0.68],
  [82, 1],
  [85, 0.4],
  [86, 0.9],
  [95, 0.74],
  [96, 0.78],
  [97, 1],
  [99, 1],
]);

const FROZEN = new Set([48, 56, 57, 66, 67]);

const COVERS = new Map([
  [0, 2],
  [1, 16],
  [2, 42],
]);

/** What sets one storm apart from another */
const CALM = { hail: 0, hailSize: 0, lull: 8 };

const STORMS = new Map([
  [95, CALM],
  [96, { ...CALM, hail: 54, hailSize: 1.45 }],
  [97, { ...CALM, lull: 5 }],
  [99, { hail: 135, hailSize: 2.3, lull: 5 }],
]);

const windOf = (storm: boolean, wet: boolean, amount: number) => {
  if (storm) {
    return 39;
  }

  return wet ? 10 + amount * 18 : 10;
};

const viewOf = (code: number, cover: number) => {
  if (code === 0) {
    return 1;
  }

  return code < 3 ? 1 - cover * 0.008 : 0;
};

const hazeOf = (fog: boolean, visibility: number | undefined) => {
  if (visibility === undefined) {
    return fog ? 1 : 0;
  }

  return Math.max(fog ? 0.65 : 0, 1 - Math.min(1, visibility / 6000));
};

/** Every measure the report left out, as that kind of weather usually is. */
const airFrom = (report: WeatherReport): Air => {
  const { code } = report;
  const storm = STORMS.has(code);
  const snow = [71, 73, 75, 77, 85, 86].includes(code);
  const wet = storm || (code >= 51 && code <= 82 && !snow);
  const fog = code === 45 || code === 48;
  const usual = AMOUNTS.get(code) ?? 0;

  const amount =
    usual && report.rain
      ? Math.min(1, usual * 0.8 + Math.min(1, report.rain / 4) * 0.2)
      : usual;

  const cover = report.cloud ?? COVERS.get(code) ?? 90;
  const speed = report.wind ?? windOf(storm, wet, amount);
  // The direction is where the wind comes from: this is its way along the river
  const from = Math.sin(((report.windFrom ?? 90) * Math.PI) / 180);

  return {
    ...(STORMS.get(code) ?? CALM),
    amount,
    cover,
    drizzle: code >= 51 && code <= 57,
    frozen: FROZEN.has(code),
    grain: code === 77,
    gray: code >= 3,
    gust: Math.max(speed, report.gust ?? speed * 1.35),
    haze: clamp(hazeOf(fog, report.visibility)),
    showers: code >= 80 && code <= 86,
    side: from < 0 ? 1 : -1,
    snow,
    snowDepth: report.snowDepth ?? (snow ? amount * 0.07 : 0),
    speed,
    storm,
    view: viewOf(code, cover),
    wet,
  };
};

/** The scene's air for the weather, or a few clouds until it is known. */
export const airOf = (weather: Weather | undefined): Air =>
  airFrom(weather?.report ?? { code: 2 });
