"use client";

import type { ReactNode } from "react";

import { DOCK_APPS } from "@/lib/apps";
import { useCopy } from "@/lib/language";
import type { WindowId } from "@/lib/windows";

const COPY = {
  en: {
    ask: "Ask about me",
    calendar: "Calendar",
    dock: "Dock",
    music: "Music",
    newTab: "(opens in a new tab)",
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
    profile: "Profil",
    projects: "Projets",
    shortcuts: "Raccourcis",
    socials: "Réseaux",
    weather: "Météo",
  },
};

const ICONS = {
  ask: "M4 5 H20 A1 1 0 0 1 21 6 V16 A1 1 0 0 1 20 17 H10 L6 20 V17 H4 A1 1 0 0 1 3 16 V6 A1 1 0 0 1 4 5 Z M8 11 H8.01 M12 11 H12.01 M16 11 H16.01",
  music:
    "M9 17 V5 L19 3 V15 M9 17 A2.5 2.5 0 1 1 4 17 A2.5 2.5 0 1 1 9 17 Z M19 15 A2.5 2.5 0 1 1 14 15 A2.5 2.5 0 1 1 19 15 Z",
  profile:
    "M12 11.5 A3.5 3.5 0 1 0 12 4.5 A3.5 3.5 0 1 0 12 11.5 Z M5 20 C5 16 8 14 12 14 C16 14 19 16 19 20",
  projects:
    "M3 7 A2 2 0 0 1 5 5 H9 L11 7.5 H19 A2 2 0 0 1 21 9.5 V17 A2 2 0 0 1 19 19 H5 A2 2 0 0 1 3 17 Z M10 11 L8 13.2 L10 15.4 M14 11 L16 13.2 L14 15.4",
  socials:
    "M9 11 A3 3 0 1 0 9 5 A3 3 0 1 0 9 11 Z M3 19 C3 15.5 5.5 13.8 9 13.8 C12.5 13.8 15 15.5 15 19 M16 5.4 A3 3 0 0 1 16 10.6 M18 14.4 C20 15.2 21 16.8 21 19",
  weather:
    "M7.5 12 A3.8 3.8 0 1 1 13.6 8.6 M9.5 2.5 V3.5 M3 9 H4 M4.9 4.4 L5.6 5.1 M14.1 4.4 L13.4 5.1 M9 20 H17.5 A3.5 3.5 0 0 0 17.8 13 A5 5 0 0 0 8.4 14 A3 3 0 0 0 9 20 Z",
};

/** A frosted tile with a line drawing on it, on a 24-grid */
export const Glyph = ({
  children,
  d,
}: {
  children?: ReactNode;
  d?: string;
}) => (
  <span aria-hidden="true" className="glyph">
    {d ? (
      <svg viewBox="0 0 24 24">
        <path d={d} />
      </svg>
    ) : (
      children
    )}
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
    { icon: ICONS.projects, id: "projects", name: t.projects },
    { icon: ICONS.socials, id: "socials", name: t.socials },
    { icon: ICONS.music, id: "music", name: t.music },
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
          <Glyph d={icon} />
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
        <path d={ICONS.ask} />
      </svg>
      <span className="chat-button__name">{t.ask}</span>
    </button>
  );
};

/** The four apps, each in a new tab, then the windows that belong to the page */
export const Dock = ({
  onToggle,
  open,
  today,
}: LauncherProps & {
  /** The day of the month on the calendar's icon, once the browser has said */
  today: number | null;
}) => {
  const t = useCopy(COPY);

  const windows = [
    { icon: <Glyph d={ICONS.weather} />, id: "weather", name: t.weather },
    {
      icon: (
        <Glyph>
          <span className="glyph__day">{today}</span>
        </Glyph>
      ),
      id: "calendar",
      name: t.calendar,
    },
    { icon: <Glyph d={ICONS.profile} />, id: "profile", name: t.profile },
  ] as const;

  return (
    <nav aria-label={t.dock} className="dock">
      {DOCK_APPS.map((app) => (
        <a
          className="dock__item"
          href={app.href}
          key={app.href}
          rel="noreferrer"
          target="_blank"
        >
          <Glyph d={app.icon} />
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
