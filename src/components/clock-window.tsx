import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { LOCALES, useLanguage } from "@/lib/language";
import type { Language } from "@/lib/language";
import type { SkyPhase } from "@/lib/sky";
import type { Weather } from "@/lib/weather";

import { WeatherIcon } from "./weather-icon";
import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: { label: "Local time and weather", title: "Local time" },
  fr: { label: "Heure locale et météo", title: "Heure locale" },
};

const NAMES: Record<CityId, string> = {
  paris: "Paris",
  "phnom-penh": "Phnom Penh",
};

const formatIn = (
  language: Language,
  tz: string,
  opts: Intl.DateTimeFormatOptions,
  d: Date
) => {
  try {
    return new Intl.DateTimeFormat(LOCALES[language], {
      ...opts,
      timeZone: tz,
    }).format(d);
  } catch {
    return "";
  }
};

interface ClockWindowProps {
  cityId: CityId;
  frame?: WindowFrame;
  now: Date | null;
  phase: SkyPhase | null;
  weather: Weather | undefined;
}

/** The time and date in the city on one side, its weather on the other */
export const ClockWindow = ({
  cityId,
  frame,
  now,
  phase,
  weather,
}: ClockWindowProps) => {
  const { tz } = CITIES[cityId];
  const language = useLanguage();
  const t = COPY[language];

  return (
    <Window
      className="clock-window"
      frame={frame}
      label={t.label}
      title={t.title}
    >
      <div className="clock">
        <div className="clock__side">
          <span className="clock__time">
            {now
              ? formatIn(
                  language,
                  tz,
                  { hour: "2-digit", hour12: false, minute: "2-digit" },
                  now
                )
              : "--:--"}
          </span>
          <span className="clock__date">
            {now
              ? formatIn(
                  language,
                  tz,
                  { day: "numeric", month: "short", weekday: "short" },
                  now
                )
              : " "}
          </span>
          <span className="clock__place">{NAMES[cityId]}</span>
        </div>
        <div className="clock__side">
          <WeatherIcon
            isDay={phase?.isDay ?? true}
            sky={weather?.sky ?? "partly-cloudy"}
          />
          <span className="clock__temp">
            {weather ? `${weather.temp}C` : "--°C"}
          </span>
          <span className="clock__sky">{weather?.cond[language] ?? " "}</span>
        </div>
      </div>
    </Window>
  );
};
