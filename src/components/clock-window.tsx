import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { fmtMinutes } from "@/lib/format";
import { LOCALES, useLanguage } from "@/lib/language";
import type { Language } from "@/lib/language";
import type { SkyPhase } from "@/lib/sky";
import type { Weather } from "@/lib/weather";

import { WeatherIcon } from "./weather-icon";
import { Window } from "./window";

const COPY = {
  en: {
    label: "Date and weather",
    moon: (rise: string, set: string) => `moonrise ${rise} · moonset ${set}`,
    sun: (rise: string, set: string) => `sunrise ${rise} · sunset ${set}`,
  },
  fr: {
    label: "Date et météo",
    // Short, so the line fits the window like the English one does
    moon: (rise: string, set: string) =>
      `lune : lever ${rise} · coucher ${set}`,
    sun: (rise: string, set: string) => `lever ${rise} · coucher ${set}`,
  },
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
  now: Date | null;
  phase: SkyPhase | null;
  weather: Weather | undefined;
}

export const ClockWindow = ({
  cityId,
  now,
  phase,
  weather,
}: ClockWindowProps) => {
  const city = CITIES[cityId];
  const language = useLanguage();
  const t = COPY[language];
  let sunLine = "";

  if (phase) {
    sunLine = phase.isDay
      ? t.sun(fmtMinutes(phase.riseM), fmtMinutes(phase.setM))
      : t.moon(fmtMinutes(phase.setM), fmtMinutes(phase.riseM));
  }

  return (
    <Window
      className="clock-window"
      label={t.label}
      title={
        <>
          <span>{city.host}</span>
          <span className="km" hidden={cityId !== "phnom-penh"}>
            {" "}
            · ភ្នំពេញ
          </span>
        </>
      }
    >
      <div className="clock-body">
        <div className="clock-text">
          <span className="clock-time">
            {now
              ? formatIn(
                  language,
                  city.tz,
                  { hour: "2-digit", hour12: false, minute: "2-digit" },
                  now
                )
              : "--:--"}
          </span>
          <span className="clock-date">
            {now
              ? formatIn(
                  language,
                  city.tz,
                  {
                    day: "numeric",
                    month: "long",
                    weekday: "long",
                    year: "numeric",
                  },
                  now
                )
              : ""}
          </span>
          <span className="clock-sun">{sunLine}</span>
        </div>
        <div className="weather">
          <WeatherIcon
            isDay={phase?.isDay ?? true}
            sky={weather?.sky ?? "partly-cloudy"}
          />
          <div className="weather-text">
            <span className="temp">{weather?.temp ?? "--°"}</span>
            <span className="cond">{weather?.cond[language] ?? " "}</span>
          </div>
        </div>
      </div>
    </Window>
  );
};
