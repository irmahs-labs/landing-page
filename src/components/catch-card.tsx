"use client";

import { useEffect, useState } from "react";

import { useCopy, useLanguage } from "@/lib/language";
import type { Pigeon } from "@/lib/pigeons";

import { PigeonArt } from "./pigeon-art";
import { RarityMark } from "./rarity-mark";
import { TodaysCatches } from "./todays-catches";

const COPY = {
  en: {
    away: "It got away!",
    fresh: "New!",
    more: "Two a day. More tomorrow.",
    see: "See it in the collection",
    seeAll: "See the collection",
  },
  fr: {
    away: "Il s’est envolé !",
    fresh: "Nouveau !",
    more: "Deux par jour. À demain !",
    see: "Voir dans la collection",
    seeAll: "Voir la collection",
  },
};

/** Long enough to read, and to press */
const SHOWS = 5000;

export interface Catch {
  /** How many can still be caught today */
  left: number;
  /** The one just caught; null for one that got away, the day's being caught */
  pigeon: Pigeon | null;
  /** The how-manieth of its kind it is */
  times: number;
}

/**
 * Pops up over the dock when a pigeon is caught or gets away, and goes by
 * itself, unless it is being pointed at. Pressing it opens the collection.
 */
export const CatchCard = ({
  caught: { left, pigeon, times },
  onDone,
  onOpen,
}: {
  caught: Catch;
  onDone: () => void;
  onOpen: () => void;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held) {
      return;
    }

    const timer = setTimeout(onDone, SHOWS);

    return () => clearTimeout(timer);
  }, [held, onDone]);

  return (
    <button
      className="catch-card"
      data-rarity={pigeon?.rarity ?? "common"}
      onBlur={() => setHeld(false)}
      onClick={onOpen}
      onFocus={() => setHeld(true)}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      title={pigeon ? t.see : t.seeAll}
      type="button"
    >
      <span className="catch-card__art">
        <PigeonArt pigeon={pigeon} size={76} />
        {times > 1 ? (
          <span aria-hidden="true" className="catch-card__more">
            +1
          </span>
        ) : null}
      </span>
      <span className="catch-card__text">
        <span className="catch-card__name">
          {pigeon ? pigeon.name[language] : t.away}
        </span>
        {pigeon ? <RarityMark rarity={pigeon.rarity} /> : t.more}
      </span>
      <span className="catch-card__end">
        {pigeon ? (
          <span className="catch-card__count" data-new={times === 1}>
            {times === 1 ? (
              t.fresh
            ) : (
              <>
                {/* What it was, until the +1 */}
                <span aria-hidden="true">×{times - 1}</span>
                <span>×{times}</span>
              </>
            )}
          </span>
        ) : null}
        <TodaysCatches left={left} />
      </span>
    </button>
  );
};
