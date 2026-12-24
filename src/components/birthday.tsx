"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { isBirthday } from "@/lib/birthday";
import { burst } from "@/lib/confetti";
import { useCopy } from "@/lib/language";

const COPY = {
  en: { wish: "Happy birthday to Irma!" },
  fr: { wish: "Joyeux anniversaire à Irma !" },
};

/** Long enough to outlast the confetti */
const SHOWS = 8000;

const Confetti = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(
    () => (ref.current ? burst(ref.current, () => setDone(true)) : undefined),
    []
  );

  return done ? null : (
    <canvas aria-hidden="true" className="confetti" ref={ref} />
  );
};

const Wish = ({ onDone }: { onDone: () => void }) => {
  const t = useCopy(COPY);

  useEffect(() => {
    const timer = setTimeout(onDone, SHOWS);

    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <span className="wish">
      <span aria-hidden="true" className="wish__cake">
        🎂
      </span>
      {t.wish}
    </span>
  );
};

/**
 * An Easter egg: on Irma's birthday, every visit starts with a burst of
 * confetti and a wish, which goes by itself. Without the confetti for a
 * visitor who asked for less motion.
 */
export const Birthday = ({ now }: { now: Date | null }) => {
  const still = useReducedMotion();
  const [wished, setWished] = useState(false);
  const today = now !== null && isBirthday(now);

  return (
    <>
      {today && !still ? <Confetti /> : null}
      <output className="wishes">
        {today && !wished ? <Wish onDone={() => setWished(true)} /> : null}
      </output>
    </>
  );
};
