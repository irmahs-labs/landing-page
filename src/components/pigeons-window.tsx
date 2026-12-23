"use client";

import { memo, useState } from "react";

import { CITIES } from "@/lib/cities";
import { fmtDate } from "@/lib/format";
import { useCopy, useLanguage } from "@/lib/language";
import { newestOf } from "@/lib/pigeon-collection";
import type { Caught, Collection } from "@/lib/pigeon-collection";
import { COLLECTION_ORDER, PIGEONS } from "@/lib/pigeons";
import type { Pigeon } from "@/lib/pigeons";

import { PigeonArt } from "./pigeon-art";
import { Gems, RARITY_NAMES, RarityMark } from "./rarity-mark";
import { TodaysCatches } from "./todays-catches";
import { Window } from "./window";
import type { WindowFrame } from "./window";

const COPY = {
  en: {
    found: (n: number, all: number) => `${n} of ${all} found`,
    hint: "They like the riverside.",
    label: "Pigeons",
    times: (n: number) => `caught ${n} times`,
    unknown: "Not met yet",
  },
  fr: {
    found: (n: number, all: number) => `${n} trouvés sur ${all}`,
    hint: "Ils aiment les bords du fleuve.",
    label: "Pigeons",
    times: (n: number) => `attrapé ${n} fois`,
    unknown: "Pas encore croisé",
  },
};

/** The pigeon picked, on the flowers of the city it was first caught in */
const Postcard = ({
  caught,
  empty,
  pigeon,
}: {
  caught: Caught | undefined;
  /** Nothing in the collection: a word on where to look */
  empty: boolean;
  pigeon: Pigeon;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();

  return (
    <div
      className="postcard"
      data-caught={Boolean(caught)}
      data-city={caught?.city ?? "paris"}
      data-rarity={pigeon.rarity}
    >
      <PigeonArt
        key={pigeon.id}
        lazy
        pigeon={caught ? pigeon : null}
        size={104}
      />
      <div className="postcard__text">
        <span className="postcard__name">
          {caught ? pigeon.name[language] : t.unknown}
          {caught && caught.times > 1 ? (
            <span className="postcard__times">
              <span aria-hidden="true">×{caught.times}</span>
              <span className="sr-only">{t.times(caught.times)}</span>
            </span>
          ) : null}
        </span>
        <RarityMark rarity={pigeon.rarity} />
        {caught ? (
          <span className="postcard__when">
            {CITIES[caught.city].name} · {fmtDate(caught.at, language)}
          </span>
        ) : null}
        {empty ? <span className="postcard__when">{t.hint}</span> : null}
      </div>
    </div>
  );
};

const BoardView = ({
  collection,
  onPick,
  picked,
}: {
  collection: Collection;
  onPick: (id: string) => void;
  picked: string | null;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();

  return (
    <ul className="flock">
      {COLLECTION_ORDER.map((each) => {
        const { id, name, rarity } = each;
        const times = collection.get(id)?.times ?? 0;
        const caught = times > 0;

        const said = [
          caught ? name[language] : t.unknown,
          RARITY_NAMES[language][rarity].toLowerCase(),
          ...(times > 1 ? [t.times(times)] : []),
        ];

        return (
          <li key={id}>
            <button
              aria-label={said.join(", ")}
              aria-pressed={id === picked}
              className="flock__pigeon"
              data-caught={caught}
              data-rarity={rarity}
              onClick={() => onPick(id)}
              type="button"
            >
              <PigeonArt lazy pigeon={caught ? each : null} size={44} />
              <Gems rarity={rarity} />
              {times > 1 ? (
                <span className="flock__times">×{times}</span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/** All 145: left as it is each time the page is drawn again for something else */
const Board = memo(BoardView);

/**
 * The pigeons caught in this browser: a row for each pattern, from common to
 * epic, a column for each colour, and the white one under them all. Those not
 * met yet are only an outline.
 */
export const PigeonsWindow = ({
  collection,
  frame,
  left,
  onPick,
  picked,
}: {
  collection: Collection;
  frame?: WindowFrame;
  /** How many can still be caught today */
  left: number;
  onPick: (id: string) => void;
  /** The pigeon on the postcard; the newest one until another is picked */
  picked: string | null;
}) => {
  const t = useCopy(COPY);
  const isOpen = !frame || frame.desktop || frame.phone || frame.tablet;
  const [built, setBuilt] = useState(isOpen);
  const shown = picked ?? newestOf(collection);
  const pigeon = PIGEONS.find(({ id }) => id === shown) ?? COLLECTION_ORDER[0];

  if (isOpen && !built) {
    setBuilt(true);
  }

  return (
    <Window
      className="pigeons-window"
      frame={frame}
      label={t.label}
      meta={
        <>
          <TodaysCatches left={left} />
          <span aria-hidden="true">
            {collection.size}/{PIGEONS.length}
          </span>
          <span className="sr-only">
            {t.found(collection.size, PIGEONS.length)}
          </span>
        </>
      }
      title={t.label}
    >
      {pigeon ? (
        <Postcard
          caught={collection.get(pigeon.id)}
          empty={collection.size === 0}
          pigeon={pigeon}
        />
      ) : null}
      {/* Only from the first time it opens, then kept as it was left */}
      {built ? (
        <Board
          collection={collection}
          onPick={onPick}
          picked={pigeon?.id ?? null}
        />
      ) : null}
    </Window>
  );
};
