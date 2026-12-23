import type { Air } from "./air";
import { clamp, mixHex, smooth, wrap } from "./math";

type SkyName = "Dawn" | "Day" | "Night" | "Sunset";

type Stops = readonly [string, string, string];

export interface Light {
  /** 0 by day, 1 in full night */
  darkness: number;
  /** How far between `from` and `to` */
  blend: number;
  from: SkyName;
  /** The street lamps and windows, 0–1 */
  lamps: number;
  isDay: boolean;
  /** The sun's or the moon's way along its arc, 0–1 */
  progress: number;
  to: SkyName;
}

/** The riverfront goes to bed at 2:20 AM on the city's own clock */
export const BEDTIME = 2 + 20 / 60;

/** Everyone has time to leave before the lights go out */
const LAST_CALL = BEDTIME - 70 / 3600;

export const SKIES: Record<SkyName, Stops> = {
  Dawn: ["#888edc", "#ffb9ac", "#ffecb6"],
  Day: ["#388de8", "#b6ddff", "#ffe4bd"],
  Night: ["#101333", "#253769", "#745980"],
  Sunset: ["#674eae", "#fb8696", "#ffc877"],
};

const OVERCAST: Stops = ["#536883", "#97a9be", "#d5d8de"];
const OVERCAST_NIGHT: Stops = ["#12182d", "#26354d", "#5c6781"];

/** Asleep from 2:20 AM until sunrise. */
export const isAsleep = (hour: number, sunrise: number) =>
  hour >= BEDTIME && hour < sunrise;

/** Closing, then asleep: no one new comes. */
export const isClosing = (hour: number, sunrise: number) =>
  hour >= LAST_CALL && hour < sunrise;

/** The light at an hour of the day, from 0 to 24, between two sunrises. */
export const lightAt = (
  hour: number,
  sunrise: number,
  sunset: number
): Light => {
  const keys: readonly (readonly [number, SkyName])[] = [
    [sunrise - 1.25, "Night"],
    [sunrise + 0.1, "Dawn"],
    [sunrise + 2.25, "Day"],
    [sunset - 2.25, "Day"],
    [sunset - 0.1, "Sunset"],
    [sunset + 1.25, "Night"],
  ];

  const next = keys.findIndex(([at]) => hour <= at);
  const [end, to] = keys[next] ?? [24, "Night"];

  const [start, from] = keys[next === -1 ? keys.length - 1 : next - 1] ?? [
    0,
    to,
  ];

  const blend = smooth(start, end, hour);
  const isDay = hour >= sunrise && hour < sunset;
  const daytime = sunset - sunrise;

  return {
    blend,
    darkness: (from === "Night" ? 1 - blend : 0) + (to === "Night" ? blend : 0),
    from,
    isDay,
    lamps:
      hour < sunrise
        ? 1 - smooth(2, BEDTIME, hour)
        : smooth(sunset - 0.85, sunset + 0.55, hour),
    progress: clamp(
      isDay
        ? (hour - sunrise) / daytime
        : wrap(hour - sunset, 24) / (24 - daytime)
    ),
    to,
  };
};

/** The sky's three colours, from the top to the horizon. */
export const skyColors = (
  { blend, darkness, from, to }: Light,
  air: Pick<Air, "gray" | "storm">
) =>
  ([0, 1, 2] as const).map((i) => {
    const clear = mixHex(SKIES[from][i], SKIES[to][i], blend);

    return air.gray
      ? mixHex(
          clear,
          mixHex(OVERCAST[i], OVERCAST_NIGHT[i], darkness),
          air.storm ? 0.86 : 0.67
        )
      : clear;
  });
