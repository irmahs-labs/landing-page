import { CITIES } from "./cities";
import type { CityId } from "./cities";
import type { Language } from "./language";

/** The kind of weather, which picks the clock window's icon */
export type WeatherSky =
  | "clear"
  | "mostly-clear"
  | "partly-cloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "rain"
  | "showers"
  | "snow"
  | "thunderstorm";

export interface Weather {
  at: number;
  /** The sky in words, in each of the site's languages */
  cond: Record<Language, string>;
  rainy: boolean;
  sky: WeatherSky;
  temp: string;
}

// WMO weather interpretation codes, as returned by Open-Meteo
const WEATHER_CODES: readonly [
  readonly number[],
  Record<Language, string>,
  WeatherSky,
  boolean,
][] = [
  [[0], { en: "Clear sky", fr: "Ciel dégagé" }, "clear", false],
  [[1], { en: "Mostly clear", fr: "Plutôt dégagé" }, "mostly-clear", false],
  [[2], { en: "Partly cloudy", fr: "Éclaircies" }, "partly-cloudy", false],
  [[3], { en: "Overcast", fr: "Couvert" }, "overcast", false],
  [[45, 48], { en: "Foggy", fr: "Brouillard" }, "fog", false],
  [[51, 53, 55, 56, 57], { en: "Drizzle", fr: "Bruine" }, "drizzle", true],
  [[61, 63, 65, 66, 67], { en: "Rain", fr: "Pluie" }, "rain", true],
  [[71, 73, 75, 77, 85, 86], { en: "Snow", fr: "Neige" }, "snow", false],
  [[80, 81, 82], { en: "Rain showers", fr: "Averses" }, "showers", true],
  [[95, 96, 99], { en: "Thunderstorms", fr: "Orages" }, "thunderstorm", true],
];

const describe = (code: number): Pick<Weather, "cond" | "rainy" | "sky"> => {
  const hit = WEATHER_CODES.find(([codes]) => codes.includes(code));

  // A code it doesn't know: a dash, under a plain cloud
  return hit
    ? { cond: hit[1], rainy: hit[3], sky: hit[2] }
    : { cond: { en: "—", fr: "—" }, rainy: false, sky: "overcast" };
};

interface OpenMeteoResponse {
  current: { temperature_2m: number; weather_code: number };
}

/**
 * The weather in a city, from Open-Meteo. Only the server calls this
 * (src/app/api/weather), so visitors' addresses never reach Open-Meteo.
 */
export const fetchWeather = async (id: CityId): Promise<Weather | null> => {
  const c = CITIES[id];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code&timezone=auto`;

  try {
    const res = await fetch(url);

    if (!res.ok) {
      return null;
    }

    // SAFETY: Open-Meteo returns these `current` fields because the URL requests them
    const data = (await res.json()) as OpenMeteoResponse;

    return {
      ...describe(data.current.weather_code),
      at: Date.now(),
      temp: `${Math.round(data.current.temperature_2m)}°`,
    };
  } catch {
    // offline or blocked: keep the placeholder
    return null;
  }
};

/** The weather in a city, from this site's own server (/api/weather) */
export const loadWeather = async (id: CityId): Promise<Weather | null> => {
  try {
    const res = await fetch(`/api/weather?city=${id}`, { cache: "no-store" });

    // SAFETY: our own /api/weather answers a 200 with a Weather
    return res.ok ? ((await res.json()) as Weather) : null;
  } catch {
    // offline: keep the placeholder
    return null;
  }
};
