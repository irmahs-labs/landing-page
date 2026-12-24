"use client";

import { useCallback, useState } from "react";
import type { ReactNode } from "react";

import { useNow } from "@/hooks/use-now";
import type { NowPlayingState } from "@/hooks/use-now-playing";
import { coverSrc } from "@/lib/cover";
import { fmtSeconds } from "@/lib/format";
import { useLanguage } from "@/lib/language";
import { SONGS } from "@/lib/tokkae";

import { TokkaeEmote } from "./tokkae-emote";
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
    nextSong: "Next song",
    nextTrack: "Next track",
    open: "Open in Spotify",
    pause: "Pause",
    play: "Play",
    prevSong: "Previous song",
    prevTrack: "Previous track",
    sings: (mood: string) => `Sings ${mood}`,
    soon: "coming soon",
    title: "Now playing",
  },
  fr: {
    label: "En écoute sur Spotify",
    nextSong: "Chanson suivante",
    nextTrack: "Titre suivant",
    open: "Ouvrir dans Spotify",
    pause: "Pause",
    play: "Lecture",
    prevSong: "Chanson précédente",
    prevTrack: "Titre précédent",
    sings: (mood: string) => `Chante ${mood}`,
    soon: "bientôt",
    title: "En écoute",
  },
};

type Copy = (typeof COPY)["en"];

// The controls are for show while music plays: they press, but don't change
// playback. While Spotify is quiet, previous and next pick Tokkae's song.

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

/** While Spotify is quiet, previous and next step through Tokkae's songs */
interface SongSteps {
  next: () => void;
  prev: () => void;
}

const Controls = ({
  playing,
  songs,
  t,
}: {
  playing: boolean;
  songs: SongSteps | null;
  t: Copy;
}) => (
  <div className="controls">
    <Control
      d={ICONS.prev}
      filled
      label={songs ? t.prevSong : t.prevTrack}
      onClick={songs?.prev}
      soon={t.soon}
    />
    <Control
      className="btn ctl ctl-main"
      d={playing ? ICONS.pause : ICONS.play}
      filled={!playing}
      label={playing ? t.pause : t.play}
      soon={t.soon}
    />
    <Control
      d={ICONS.next}
      filled
      label={songs ? t.nextSong : t.nextTrack}
      onClick={songs?.next}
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

type Song = (typeof SONGS)[number];

/** Which song Tokkae is on, and how it got there */
interface SongTurn {
  /** Which way the last step went; 0 before the first */
  by: -1 | 0 | 1;
  /** The song that is sliding away, if any */
  last: Song | null;
  /** How many steps so far: a turn's own song keeps its place as it leaves */
  nth: number;
  song: Song;
}

/** Which side a song comes in from, for its styles */
const cameFrom = (by: SongTurn["by"]) => {
  if (by === 0) {
    return;
  }

  return by === 1 ? "right" : "left";
};

/** Tokkae in the cover: one song slides away as the next one slides in */
const Songs = ({ onLeft, turn }: { onLeft: () => void; turn: SongTurn }) => {
  const from = cameFrom(turn.by);

  return (
    <span className="songs" data-from={from}>
      {turn.last ? (
        <span
          className="songs__leaving"
          key={turn.nth - 1}
          onAnimationEnd={onLeft}
        >
          <TokkaeEmote anim={turn.last.anim} />
        </span>
      ) : null}
      <span className={from && "songs__arriving"} key={turn.nth}>
        <TokkaeEmote anim={turn.song.anim} />
      </span>
    </span>
  );
};

/**
 * The album cover, a record for a song without one, or Tokkae when nothing
 * is playing; links to the song if any
 */
const Cover = ({
  image,
  onLeft,
  turn,
  url,
  waiting,
}: {
  image: string | null;
  /** The last song has slid away */
  onLeft: () => void;
  turn: SongTurn;
  url: string | null;
  /** Spotify hasn't answered yet: nothing drawn, so nothing changes when it does */
  waiting: boolean;
}) => {
  let art: ReactNode = url ? <Record /> : <Songs onLeft={onLeft} turn={turn} />;

  if (waiting) {
    art = null;
  }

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

  if (!url) {
    return (
      <div
        className="cover"
        style={waiting ? undefined : { backgroundColor: turn.song.cover }}
      >
        {inside}
      </div>
    );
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
 * Which of Tokkae's songs plays while Spotify is quiet, and the steps
 * previous and next take through them (none while music plays)
 */
const useTokkaeSong = (quiet: boolean) => {
  const [turn, setTurn] = useState<SongTurn>({
    by: 0,
    last: null,
    nth: 0,
    song: SONGS[0],
  });

  const step = (by: -1 | 1) =>
    setTurn(({ nth, song }) => {
      const next = (SONGS.indexOf(song) + by + SONGS.length) % SONGS.length;

      return { by, last: song, nth: nth + 1, song: SONGS[next] ?? SONGS[0] };
    });

  const onLeft = useCallback(
    () => setTurn((was) => ({ ...was, last: null })),
    []
  );

  const steps: SongSteps | null = quiet
    ? { next: () => step(1), prev: () => step(-1) }
    : null;

  return { onLeft, steps, turn };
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
    return (
      <div className="progress">
        <div className="bar">
          <div className="bar-fill stripes" />
        </div>
        <div className="times">
          <span>-:--</span>
          <span>-:--</span>
        </div>
      </div>
    );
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
  const { onLeft, steps: songs, turn } = useTokkaeSong(!track);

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
          onLeft={onLeft}
          turn={turn}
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
                <span
                  className="song-mood"
                  data-from={cameFrom(turn.by)}
                  key={turn.nth}
                >
                  {t.sings(turn.song.mood[language])}
                </span>
              </span>
              <span className="track-artist">Tokkae</span>
            </div>
          )}
        </div>

        <Progress data={data} fetchedAt={fetchedAt} />

        <Controls playing={playing} songs={songs} t={t} />
      </div>
    </Window>
  );
};
