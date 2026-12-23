"use client";

import type { ReactNode } from "react";

import { useMagnify } from "@/hooks/use-magnify";
import { DOCK_APPS } from "@/lib/apps";
import { useCopy } from "@/lib/language";
import type { WeatherSky } from "@/lib/weather";
import type { WindowId } from "@/lib/windows";

import { Art } from "./icons";
import { WeatherIcon } from "./weather-icon";

const COPY = {
  en: {
    ask: "Ask about me",
    calendar: "Calendar",
    dock: "Dock",
    music: "Music",
    newTab: "(opens in a new tab)",
    pigeons: "Pigeons",
    profile: "Profile",
    projects: "Projects",
    shortcuts: "Shortcuts",
    socials: "Socials",
    weather: "Weather",
  },
  fr: {
    ask: "Questions ?",
    calendar: "Calendrier",
    dock: "Dock",
    music: "Musique",
    newTab: "(s’ouvre dans un nouvel onglet)",
    pigeons: "Pigeons",
    profile: "Profil",
    projects: "Projets",
    shortcuts: "Raccourcis",
    socials: "Réseaux",
    weather: "Météo",
  },
};

/** Three dots in a speech bubble, drawn to take the button's colour */
const BUBBLE =
  "M4 5 H20 A1 1 0 0 1 21 6 V16 A1 1 0 0 1 20 17 H10 L6 20 V17 H4 A1 1 0 0 1 3 16 V6 A1 1 0 0 1 4 5 Z M8 11 H8.01 M12 11 H12.01 M16 11 H16.01";

/** An icon of the desktop or the dock, with whatever is live on it */
const Glyph = ({ children, src }: { children?: ReactNode; src?: string }) => (
  <span aria-hidden="true" className="glyph">
    {src && <Art size={58} src={src} />}
    {children}
  </span>
);

interface LauncherProps {
  /** Which windows are open on this screen */
  open: readonly WindowId[];
  onToggle: (id: WindowId) => void;
}

/** The icons down the side of the desktop, or in a row on a phone */
export const Shortcuts = ({ onToggle, open }: LauncherProps) => {
  const t = useCopy(COPY);

  const shortcuts = [
    { icon: "/icons/projects.webp", id: "projects", name: t.projects },
    { icon: "/icons/socials.webp", id: "socials", name: t.socials },
    { icon: "/icons/music.webp", id: "music", name: t.music },
    { icon: "/icons/pigeons.webp", id: "pigeons", name: t.pigeons },
  ] as const;

  return (
    <nav aria-label={t.shortcuts} className="shortcuts">
      {shortcuts.map(({ icon, id, name }) => (
        <button
          aria-expanded={open.includes(id)}
          className="shortcut"
          data-opens={id}
          key={id}
          onClick={() => onToggle(id)}
          type="button"
        >
          <Glyph src={icon} />
          <span className="shortcut__name">{name}</span>
        </button>
      ))}
    </nav>
  );
};

/** The round button floating in the corner, which opens the chat over it */
export const ChatButton = ({ onToggle, open }: LauncherProps) => {
  const t = useCopy(COPY);

  return (
    <button
      aria-expanded={open.includes("chat")}
      className="chat-button"
      data-opens="chat"
      onClick={() => onToggle("chat")}
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d={BUBBLE} />
      </svg>
      <span className="chat-button__name">{t.ask}</span>
    </button>
  );
};

/** The four apps, each in a new tab, then the windows that belong to the page */
export const Dock = ({
  isDay,
  onToggle,
  open,
  sky,
  today,
}: LauncherProps & {
  /** Whether the sun is up in the city shown */
  isDay: boolean;
  /** The city's sky, on the weather's icon */
  sky: WeatherSky;
  /** The day of the month on the calendar's icon, once the browser has said */
  today: number | null;
}) => {
  const t = useCopy(COPY);
  const ref = useMagnify();

  const windows = [
    {
      icon: (
        <Glyph>
          <WeatherIcon isDay={isDay} sky={sky} />
        </Glyph>
      ),
      id: "weather",
      name: t.weather,
    },
    {
      icon: (
        <Glyph src="/icons/calendar.webp">
          <span className="glyph__day">{today}</span>
        </Glyph>
      ),
      id: "calendar",
      name: t.calendar,
    },
    {
      icon: <Glyph src="/icons/profile.webp" />,
      id: "profile",
      name: t.profile,
    },
  ] as const;

  return (
    <nav aria-label={t.dock} className="dock" ref={ref}>
      {DOCK_APPS.map((app) => (
        <a
          className="dock__item"
          href={app.href}
          key={app.href}
          rel="noreferrer"
          target="_blank"
        >
          <Glyph src={app.icon} />
          <span className="dock__name">
            {app.name}
            <span className="sr-only"> {t.newTab}</span>
          </span>
        </a>
      ))}
      <span className="dock__line" />
      {windows.map(({ icon, id, name }) => (
        <button
          aria-expanded={open.includes(id)}
          className="dock__item"
          data-opens={id}
          key={id}
          onClick={() => onToggle(id)}
          type="button"
        >
          {icon}
          <span className="dock__name">{name}</span>
        </button>
      ))}
    </nav>
  );
};
