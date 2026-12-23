import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { LOCALES, useLanguage } from "@/lib/language";
import type { Language } from "@/lib/language";
import type { SkyPhase } from "@/lib/sky";
import type { Weather } from "@/lib/weather";
import { windOf } from "@/lib/wind";

import { WeatherIcon } from "./weather-icon";
import { WindFlower } from "./wind-flower";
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

/** The city, its date and time on one side, its weather on the other */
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
  const wind = windOf(weather?.report, language);

  return (
    <Window
      className="clock-window"
      frame={frame}
      label={t.label}
      title={t.title}
    >
      {/* Another city: its time and weather come in anew */}
      <div className="clock" key={cityId}>
        <div className="clock__side">
          <span className="clock__place">{NAMES[cityId]}</span>
          <span className="clock__date">
            {now
              ? formatIn(
                  language,
                  tz,
                  { day: "numeric", month: "short", weekday: "short" },
                  now
                )
              : "\u00A0"}
          </span>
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
        </div>
        <div className="clock__side">
          <WeatherIcon
            isDay={phase?.isDay ?? true}
            sky={weather?.sky ?? "partly-cloudy"}
          />
          <span className="clock__temp">
            {weather ? `${weather.temp}C` : "--°C"}
          </span>
          <span className="clock__sky">
            {weather?.cond[language] ?? "\u00A0"}
          </span>
          {/* Its line is kept while the weather is on its way */}
          {(wind ?? !weather) && (
            <span className="clock__wind">
              {wind ? (
                <>
                  <WindFlower from={wind.point} />
                  <span aria-hidden="true">{wind.speed}</span>
                  <span className="sr-only">{wind.spoken}</span>
                </>
              ) : (
                "\u00A0"
              )}
            </span>
          )}
        </div>
      </div>
    </Window>
  );
};
