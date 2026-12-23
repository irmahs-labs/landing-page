"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { CityId } from "@/lib/cities";
import { moonAngle } from "@/lib/festival-calendar/sky/sky";
import { useCopy } from "@/lib/language";
import type { Perch } from "@/lib/riverfront/birds";
import { startRiverfront } from "@/lib/riverfront/scene";
import type {
  Riverfront as Scene,
  Showing,
  Sitting,
} from "@/lib/riverfront/scene";
import type { SkyPhase } from "@/lib/sky";
import type { Weather } from "@/lib/weather";
import { PHONE } from "@/lib/windows";

const COPY = {
  en: { pigeon: "A pigeon", walk: "Send someone for a walk" },
  fr: { pigeon: "Un pigeon", walk: "Envoyer quelqu’un se promener" },
};

const DAY_MS = 86_400_000;

/**
 * While developing, `?weather=63&time=21.5&day=4` shows rain, half past nine
 * in the evening and Friday's vendor. Nothing on the real site.
 */
const previewOf = () => {
  if (process.env.NODE_ENV !== "development") {
    return {};
  }

  const asked = new URLSearchParams(window.location.search);

  const read = (name: string) =>
    asked.has(name) ? Number(asked.get(name)) : undefined;

  return { code: read("weather"), day: read("day"), hour: read("time") };
};

/** No smaller to press than this, however far the pigeon */
const LEAST = 24;

/** Whether a window lies over a place on the page */
const isCovered = (x: number, y: number) =>
  Boolean(document.elementFromPoint(x, y)?.closest(".window"));

/** The top of the dock, for two pigeons where the flowers don't show */
const ledgeNow = () => {
  const dock = document.querySelector(".dock")?.getBoundingClientRect();

  if (!dock) {
    return [];
  }

  // On a phone the chat's button is over the right-hand end
  const across = window.matchMedia(PHONE).matches ? [0.1, 0.34] : [0.07, 0.93];

  return across.map((share, i): Perch | null => {
    const height = i ? 43 : 46;
    const x = dock.left + share * dock.width;
    const y = dock.top + 1;

    // Only its feet would show under the window
    return isCovered(x, y - height)
      ? null
      : { faces: i ? 1 : -1, height, x, y };
  });
};

/**
 * Irma's painted riverfront behind the windows, at the city's own hour and in
 * its own weather. A click on it sends someone for a walk.
 */
export const Riverfront = ({
  caught,
  cityId,
  now,
  onCatch,
  phase,
  start = startRiverfront,
  weather,
}: {
  /** The pigeons in the collection, by their place in PIGEONS */
  caught: ReadonlySet<number>;
  cityId: CityId;
  now: Date | null;
  /** Told of a pigeon pressed, by its place in PIGEONS */
  onCatch: (bird: number) => void;
  phase: SkyPhase | null;
  /** What draws the scene; tests pass their own */
  start?: typeof startRiverfront;
  weather: Weather | undefined;
}) => {
  const t = useCopy(COPY);
  const still = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const clouds = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  // What to show again when the scene starts over
  const showing = useRef<Showing | null>(null);
  // What the scene asks for when it looks at the clock
  const kept = useRef(caught);
  const [ready, setReady] = useState(false);
  const [pigeons, setPigeons] = useState<readonly Sitting[]>([]);
  const sunrise = phase ? phase.riseM / 60 : null;
  const sunset = phase ? phase.setM / 60 : null;
  const today = now ? Math.floor(now.getTime() / DAY_MS) : null;

  useEffect(() => {
    kept.current = caught;
  }, [caught]);

  useEffect(() => {
    if (!canvas.current) {
      return;
    }

    scene.current = start(canvas.current, {
      caught: () => kept.current,
      clouds: clouds.current,
      ledge: ledgeNow,
      onPigeons: setPigeons,
      onReady: () => setReady(true),
      preview: previewOf(),
      still,
    });

    if (showing.current) {
      scene.current?.show(showing.current);
    }

    return () => scene.current?.stop();
  }, [start, still]);

  useEffect(() => {
    if (sunrise === null || sunset === null || today === null) {
      return;
    }

    const { code } = previewOf();

    showing.current = {
      city: cityId,
      moon: moonAngle(new Date(today * DAY_MS + DAY_MS / 2)),
      sunrise,
      sunset,
      weather:
        code === undefined || !weather
          ? weather
          : { ...weather, report: { code } },
    };
    scene.current?.show(showing.current);
  }, [cityId, sunrise, sunset, today, weather]);

  useEffect(() => {
    // On the scene itself, which the windows let clicks through to between
    // them: iPhones send a tap only to what listens for one
    const ground = canvas.current;
    const onClick = ({ clientX }: MouseEvent) => scene.current?.walk(clientX);
    ground?.addEventListener("click", onClick);

    return () => ground?.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <div aria-hidden="true">
        <canvas
          className="riverfront"
          data-ready={ready || undefined}
          ref={canvas}
        />
        <div className="riverfront__sky">
          <div className="riverfront__clouds" ref={clouds} />
        </div>
      </div>
      {pigeons.map(({ height, near, slot, x, y }) => {
        const size = Math.max(LEAST, height);

        return (
          <button
            aria-label={t.pigeon}
            className="riverfront__pigeon"
            key={slot}
            onClick={() => {
              const bird = scene.current?.startle(slot) ?? null;

              if (bird !== null) {
                onCatch(bird);
              }
            }}
            style={{
              height: size,
              left: x - size / 2,
              top: y - height / 2 - size / 2,
              width: size,
            }}
            // The small ones are too many to step through one by one
            tabIndex={near ? 0 : -1}
            type="button"
          />
        );
      })}
      {still ? null : (
        <button
          className="btn riverfront__walk"
          onClick={() => scene.current?.walk(window.innerWidth / 2)}
          type="button"
        >
          {t.walk}
        </button>
      )}
    </>
  );
};
