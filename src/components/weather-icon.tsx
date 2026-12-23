import type { WeatherSky } from "@/lib/weather";

import { Art } from "./icons";

/** Each sky's picture in public/icons/weather, and its own for the night */
const PICTURES: Record<WeatherSky, { day: string; night?: string }> = {
  clear: { day: "clear-sky", night: "clear-sky-night" },
  drizzle: { day: "drizzle" },
  fog: { day: "fog" },
  "mostly-clear": { day: "mostly-clear", night: "mostly-clear-night" },
  overcast: { day: "overcast" },
  "partly-cloudy": { day: "partly-cloudy", night: "partly-cloudy-night" },
  rain: { day: "rain" },
  showers: { day: "rain-showers" },
  snow: { day: "snow" },
  thunderstorm: { day: "thunderstorm" },
};

/** The sky's icon, with the sun or the moon as the hour has it */
export const WeatherIcon = ({
  isDay,
  sky,
}: {
  isDay: boolean;
  sky: WeatherSky;
}) => {
  const { day, night = day } = PICTURES[sky];

  return (
    <Art
      className="wx"
      size={56}
      src={`/icons/weather/${isDay ? day : night}.webp`}
    />
  );
};
