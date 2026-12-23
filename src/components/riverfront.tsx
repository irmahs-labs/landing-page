"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import type { CityId } from "@/lib/cities";
import { moonAngle } from "@/lib/festival-calendar/sky/sky";
import { useCopy } from "@/lib/language";
import { startRiverfront } from "@/lib/riverfront/scene";
import type { Riverfront as Scene, Showing } from "@/lib/riverfront/scene";
import type { SkyPhase } from "@/lib/sky";
import type { Weather } from "@/lib/weather";

const COPY = {
  en: { walk: "Send someone for a walk" },
  fr: { walk: "Envoyer quelqu’un se promener" },
};

/** The bare desktop: what lies between the windows, not the windows */
const OPEN_GROUND = "html, body, .os, .desktop, .bottom, .riverfront";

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

/**
 * Irma's painted riverfront behind the windows, at the city's own hour and in
 * its own weather. A click on it sends someone for a walk.
 */
export const Riverfront = ({
  cityId,
  now,
  phase,
  start = startRiverfront,
  weather,
}: {
  cityId: CityId;
  now: Date | null;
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
  const [ready, setReady] = useState(false);
  const sunrise = phase ? phase.riseM / 60 : null;
  const sunset = phase ? phase.setM / 60 : null;
  const today = now ? Math.floor(now.getTime() / DAY_MS) : null;

  useEffect(() => {
    if (!canvas.current) {
      return;
    }

    scene.current = start(canvas.current, {
      clouds: clouds.current,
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
    const onClick = ({ clientX, target }: MouseEvent) => {
      if (target instanceof Element && target.matches(OPEN_GROUND)) {
        scene.current?.walk(clientX);
      }
    };

    document.addEventListener("click", onClick);

    return () => document.removeEventListener("click", onClick);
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
