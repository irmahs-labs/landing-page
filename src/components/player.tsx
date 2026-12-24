"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { useNow } from "@/hooks/use-now";
import type { NowPlayingState } from "@/hooks/use-now-playing";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { coverSrc } from "@/lib/cover";
import { fmtSeconds } from "@/lib/format";
import { useLanguage } from "@/lib/language";
import { MOODS } from "@/lib/moods";
import type { Mood } from "@/lib/moods";

import { TokkaeStage } from "./tokkae-stage";
import { Window } from "./window";
import type { WindowFrame } from "./window";

const ICONS = {
  next: "M6 6 L15 12 L6 18 Z M18 6 V18",
  pause: "M9 6 V18 M15 6 V18",
  play: "M8 5.5 L18.5 12 L8 18.5 Z",
  prev: "M18 6 L9 12 L18 18 Z M6 6 V18",
};

const COPY = {
  en: {
    label: "Now playing on Spotify",
    nextMood: "Next mood",
    nextTrack: "Next track",
    open: "Open in Spotify",
    pause: "Pause",
    play: "Play",
    prevMood: "Previous mood",
    prevTrack: "Previous track",
    sings: (mood: string) => `Sings ${mood}`,
    soon: "coming soon",
    title: "Now playing",
  },
  fr: {
    label: "En écoute sur Spotify",
    nextMood: "Humeur suivante",
    nextTrack: "Titre suivant",
    open: "Ouvrir dans Spotify",
    pause: "Pause",
    play: "Lecture",
    prevMood: "Humeur précédente",
    prevTrack: "Titre précédent",
    sings: (mood: string) => `Chante ${mood}`,
    soon: "bientôt",
    title: "En écoute",
  },
};

type Copy = (typeof COPY)["en"];

// The controls are for show while music plays: they press, but don't change
// playback. While Spotify is quiet they are Tokkae's: play and pause her song,
// and previous and next change her mood.

const Icon = ({ d, filled }: { d: string; filled?: boolean }) => (
  <svg
    aria-hidden="true"
    className={filled ? "is-filled" : undefined}
    viewBox="0 0 24 24"
  >
    <path d={d} />
  </svg>
);

/** A control button: for show unless it is given something to do */
const Control = ({
  className = "btn ctl",
  d,
  filled,
  label,
  onClick,
  soon,
}: {
  className?: string;
  d: string;
  filled?: boolean;
  label: string;
  onClick?: () => void;
  /** Its title while it's only for show */
  soon: string;
}) => (
  <button
    aria-label={label}
    className={className}
    onClick={onClick}
    title={onClick ? label : soon}
    type="button"
  >
    <Icon d={d} filled={filled} />
  </button>
);

/** What the controls do while Spotify is quiet and Tokkae sings */
interface Singer {
  next: () => void;
  prev: () => void;
  toggle: () => void;
}

const Controls = ({
  playing,
  singer,
  t,
}: {
  playing: boolean;
  singer: Singer | null;
  t: Copy;
}) => (
  <div className="controls">
    <Control
      d={ICONS.prev}
      filled
      label={singer ? t.prevMood : t.prevTrack}
      onClick={singer?.prev}
      soon={t.soon}
    />
    <Control
      className="btn ctl ctl-main"
      d={playing ? ICONS.pause : ICONS.play}
      filled={!playing}
      label={playing ? t.pause : t.play}
      onClick={singer?.toggle}
      soon={t.soon}
    />
    <Control
      d={ICONS.next}
      filled
      label={singer ? t.nextMood : t.nextTrack}
      onClick={singer?.next}
      soon={t.soon}
    />
  </div>
);

const Record = () => (
  <svg aria-hidden="true" className="record" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9.5" />
    <circle className="record-label" cx="12" cy="12" r="3" />
    <circle className="record-hole" cx="12" cy="12" r="0.6" />
  </svg>
);

/**
 * The album cover, a record for a song without one, or Tokkae when nothing
 * is playing; links to the song if any
 */
const Cover = ({
  image,
  mood,
  singing,
  url,
  waiting,
}: {
  image: string | null;
  mood: Mood;
  /** Tokkae is singing, not paused */
  singing: boolean;
  url: string | null;
  /** Spotify hasn't answered yet: nothing drawn, so nothing changes when it does */
  waiting: boolean;
}) => {
  let art: ReactNode = <Record />;

  const cover = image ? coverSrc(image) : null;

  if (cover) {
    // Through irmahs.dev, so the visitor's browser never contacts Spotify.
    // Empty alt: the cover is hidden from screen readers, and the song's
    // title beside it is the link
    // oxlint-disable-next-line next/no-img-element -- small album cover, sized by CSS
    art = <img alt="" src={cover} />;
  }

  const inside = (
    <>
      {art}
      <span aria-hidden="true" className="eq">
        <i />
        <i />
        <i />
      </span>
    </>
  );

  if (waiting) {
    return <div className="cover" />;
  }

  if (!url) {
    return <TokkaeStage mood={mood} playing={singing} />;
  }

  // The title beside it is the accessible link, so this one stays out of the tab order
  return (
    <a
      aria-hidden="true"
      className="cover"
      href={url}
      rel="noreferrer"
      tabIndex={-1}
      target="_blank"
    >
      {inside}
    </a>
  );
};

/**
 * Tokkae's mood and whether she sings, while Spotify is quiet, and what the
 * controls do to them (nothing while music plays). She sings from the start,
 * but for visitors who ask for less motion, who can press play.
 */
const useTokkae = (quiet: boolean) => {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const [wanted, setWanted] = useState<boolean | null>(null);
  const singing = wanted ?? !reduceMotion;

  const step = (by: number) =>
    setIndex((i) => (i + by + MOODS.length) % MOODS.length);

  const singer: Singer | null = quiet
    ? {
        next: () => step(1),
        prev: () => step(-1),
        toggle: () => setWanted(!singing),
      }
    : null;

  return { mood: MOODS[index] ?? MOODS[0], singer, singing };
};

/** The window's state class: waiting for Spotify, idle, paused or playing */
const stateClass = (waiting: boolean, playing: boolean | null) => {
  if (waiting) {
    return " is-waiting";
  }

  if (playing === null) {
    return " is-idle";
  }

  return playing ? "" : " is-paused";
};

/** How far the song is. It moves on between Spotify's answers, on its own clock. */
const Progress = ({ data, fetchedAt }: NowPlayingState) => {
  const now = useNow();
  const track = data && "title" in data ? data : null;

  if (!track) {
    return null;
  }

  const dur = Math.floor(track.durationMs / 1000);

  const sincePoll =
    track.playing && now ? Math.max(0, now.getTime() - fetchedAt) : 0;

  const pos = Math.min(dur, Math.floor((track.progressMs + sincePoll) / 1000));

  return (
    <div className="progress">
      <div className="bar">
        <div
          className="bar-fill stripes"
          style={{ width: `${dur ? ((pos / dur) * 100).toFixed(1) : 0}%` }}
        />
      </div>
      <div className="times">
        <span>{fmtSeconds(pos)}</span>
        <span>{fmtSeconds(dur)}</span>
      </div>
    </div>
  );
};

/**
 * What's playing on Spotify right now, from `nowPlaying`. The cover and the
 * title open the song on Spotify in a new tab.
 */
export const Player = ({
  frame,
  nowPlaying,
}: {
  frame?: WindowFrame;
  /** Spotify's last answer, kept by the desktop so reopening is instant */
  nowPlaying: NowPlayingState;
}) => {
  const { data, fetchedAt } = nowPlaying;
  // Until Spotify first answers, an empty cover: not Tokkae for a blink
  const waiting = fetchedAt === 0;
  const language = useLanguage();
  const t = COPY[language];
  const track = data && "title" in data ? data : null;
  const playing = Boolean(track?.playing);
  const url = track ? (track.url ?? "https://open.spotify.com") : null;
  const { mood, singer, singing } = useTokkae(!track && !waiting);

  const state = stateClass(waiting, track ? playing : null);

  return (
    <Window
      className={`player-window${state}`}
      label={t.label}
      frame={frame}
      title={t.title}
    >
      <div className="player-body">
        <Cover
          image={track?.image ?? null}
          mood={mood}
          singing={singing}
          url={url}
          waiting={waiting}
        />

        <div className="track-row">
          {track && url ? (
            <a
              className="track"
              href={url}
              rel="noreferrer"
              target="_blank"
              title={t.open}
            >
              <span className="track-title">{track.title}</span>
              <span className="track-artist">{track.artist ?? ""}</span>
            </a>
          ) : (
            <div className="track">
              <span aria-live="polite" className="track-title">
                {t.sings(mood.how[language])}
              </span>
              <span className="track-artist">Tokkae</span>
            </div>
          )}
        </div>

        <Progress data={data} fetchedAt={fetchedAt} />

        <Controls playing={singer ? singing : playing} singer={singer} t={t} />
      </div>
    </Window>
  );
};
