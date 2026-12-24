"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useMinute } from "@/hooks/use-now";
import { useNowPlaying } from "@/hooks/use-now-playing";
import { keepPigeon, usePigeons } from "@/hooks/use-pigeons";
import { usePresence } from "@/hooks/use-presence";
import { useScreen } from "@/hooks/use-screen";
import { useStoredChoice } from "@/hooks/use-stored-choice";
import { CITIES, CITY_IDS, DEFAULT_CITY } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { PIGEONS } from "@/lib/pigeons";
import { skyPhase } from "@/lib/sky";
import { loadWeather } from "@/lib/weather";
import type { Weather } from "@/lib/weather";
import { AT_FIRST, openWindow, toggleWindow } from "@/lib/windows";
import type { WindowId } from "@/lib/windows";

import { Backdrop } from "./backdrop";
import { Birthday } from "./birthday";
import { CalendarWindow } from "./calendar-window";
import { CatchCard } from "./catch-card";
import type { Catch } from "./catch-card";
import { ChatWindow } from "./chat-window";
import { CityToggle } from "./city-toggle";
import { ClockWindow } from "./clock-window";
import { Footer } from "./footer";
import { Header } from "./header";
import { ChatButton, Dock, Shortcuts } from "./launcher";
import { PigeonsWindow } from "./pigeons-window";
import { Player } from "./player";
import { ProfileWindow } from "./profile-window";
import { ProjectsWindow } from "./projects-window";
import { Riverfront } from "./riverfront";
import { SocialsWindow } from "./socials-window";
import type { WindowFrame } from "./window";

const WEATHER_TTL = 15 * 60 * 1000;

/** The weather in the city shown, refreshed every 15 minutes */
const useWeather = (cityId: CityId) => {
  const [weather, setWeather] = useState<Partial<Record<CityId, Weather>>>({});
  // Mirrors `weather` so the effect can check freshness without depending on it
  const cache = useRef(weather);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      const fresh = await loadWeather(cityId);

      if (alive && fresh) {
        cache.current = { ...cache.current, [cityId]: fresh };
        setWeather(cache.current);
      }
    };

    const cached = cache.current[cityId];

    if (!cached || Date.now() - cached.at >= WEATHER_TTL) {
      void load();
    }

    const id = setInterval(load, WEATHER_TTL);

    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [cityId]);

  return weather[cityId];
};

/** The desktop: windows of frosted glass over the city's sky and river */
export const Landing = () => {
  const now = useMinute();
  const online = usePresence();
  const screen = useScreen();
  const [cityId, saveCity] = useStoredChoice("city", CITY_IDS, DEFAULT_CITY);
  const weather = useWeather(cityId);
  const [windows, setWindows] = useState(AT_FIRST);
  const open = windows[screen];
  const nowPlaying = useNowPlaying(open.includes("music"));
  const phase = now ? skyPhase(CITIES[cityId], now) : null;
  const { collection, left } = usePigeons(now);
  const [picked, setPicked] = useState<string | null>(null);
  const [caught, setCaught] = useState<(Catch & { nth: number }) | null>(null);
  const forget = useCallback(() => setCaught(null), []);

  const onCatch = (bird: number) => {
    const pigeon = PIGEONS[bird];

    if (pigeon) {
      const kept = keepPigeon(pigeon.id, cityId);

      if (kept) {
        setPicked(pigeon.id);
      }

      setCaught((was) => ({
        left: kept?.left ?? 0,
        nth: (was?.nth ?? 0) + 1,
        pigeon: kept ? pigeon : null,
        times: kept?.times ?? 0,
      }));
    }
  };

  const toggle = (id: WindowId) =>
    setWindows((was) => toggleWindow(was, id, screen));

  const frame = (id: WindowId): WindowFrame => ({
    desktop: windows.desktop.includes(id),
    onHide: () => {
      toggle(id);
      // The button pressed goes with the window: back to what opened it
      document
        .querySelector<HTMLElement>(`[data-opens="${id}"]`)
        ?.focus({ preventScroll: true });
    },
    phone: windows.phone.includes(id),
    tablet: windows.tablet.includes(id),
  });

  return (
    <>
      <Backdrop phase={phase} rainy={Boolean(weather?.rainy)} />
      <Riverfront
        cityId={cityId}
        now={now}
        onCatch={onCatch}
        phase={phase}
        weather={weather}
      />
      <div className="os">
        <Header online={online}>
          <CityToggle current={cityId} onPick={saveCity} />
        </Header>
        <main className="desktop">
          <Shortcuts onToggle={toggle} open={open} />
          <ClockWindow
            cityId={cityId}
            frame={frame("weather")}
            now={now}
            phase={phase}
            weather={weather}
          />
          <ProfileWindow frame={frame("profile")} />
          <Player frame={frame("music")} nowPlaying={nowPlaying} />
          <ProjectsWindow frame={frame("projects")} />
          <SocialsWindow frame={frame("socials")} />
          <CalendarWindow frame={frame("calendar")} now={now} />
          <PigeonsWindow
            collection={collection}
            frame={frame("pigeons")}
            left={left}
            onPick={setPicked}
            picked={picked}
          />
          <ChatWindow frame={frame("chat")} />
        </main>
        <div className="bottom">
          <ChatButton onToggle={toggle} open={open} />
          <Dock
            isDay={phase?.isDay ?? true}
            onToggle={toggle}
            open={open}
            sky={weather?.sky ?? "partly-cloudy"}
            today={now ? now.getDate() : null}
          />
          <Footer />
        </div>
      </div>
      <Birthday now={now} />
      <output className="catches">
        {caught ? (
          <CatchCard
            caught={caught}
            key={caught.nth}
            onDone={forget}
            onOpen={() => {
              setPicked((was) => caught.pigeon?.id ?? was);
              setWindows((was) => openWindow(was, "pigeons", screen));
              forget();
            }}
          />
        ) : null}
      </output>
    </>
  );
};
