"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useCopy } from "@/lib/language";
import type { Mood } from "@/lib/moods";
import type { createStage, Stage } from "@/lib/tokkae-3d/stage";

import { TokkaeEmote } from "./tokkae-emote";

const COPY = {
  en: { jump: "Make Tokkae jump" },
  fr: { jump: "Faire sauter Tokkae" },
};

type LoadStage = () => Promise<{ createStage: typeof createStage }>;

// Her code is only fetched once there is someone to sing to
const loadStage: LoadStage = () => import("@/lib/tokkae-3d/stage");

/**
 * Starts the 3D Tokkae in a box, and keeps to its size while it can be seen.
 * Null where the browser can't draw in 3D.
 */
const startStage = async (
  box: HTMLElement,
  load: LoadStage,
  options: { isCalm: boolean; mood: Mood["id"] }
): Promise<Stage | null> => {
  if (!("WebGL2RenderingContext" in window)) {
    return null;
  }

  // A canvas of its own: one that has been given up can't be drawn on again
  const canvas = document.createElement("canvas");

  try {
    const code = await load();
    const stage = code.createStage(canvas, options);
    box.append(canvas);

    const sized = new ResizeObserver(() => {
      if (box.clientWidth && box.clientHeight) {
        stage.resize(box.clientWidth, box.clientHeight);
      }
    });

    const seen = new IntersectionObserver(([entry]) =>
      stage.setSeen(Boolean(entry?.isIntersecting))
    );

    sized.observe(box);
    seen.observe(box);

    return {
      ...stage,
      dispose: () => {
        sized.disconnect();
        seen.disconnect();
        stage.dispose();
        canvas.remove();
      },
    };
  } catch {
    return null;
  }
};

/**
 * Tokkae singing at her mic in 3D, in a mood, for when there's no music. A
 * click makes her jump and throw confetti. Where the browser can't draw in 3D
 * she is her pixel self, and only sings.
 */
export const TokkaeStage = ({
  load = loadStage,
  mood,
  playing,
}: {
  /** Fetches her code; a test gives its own */
  load?: LoadStage;
  mood: Mood;
  playing: boolean;
}) => {
  const t = useCopy(COPY);
  const isCalm = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const stage = useRef<Stage | null>(null);
  // What to start with, once her code is here
  const latest = useRef({ mood, playing });
  const [look, setLook] = useState<"coming" | "flat" | "here">("coming");

  useEffect(() => {
    latest.current = { mood, playing };
    stage.current?.sing(mood.id);
    stage.current?.setPlaying(playing);
  }, [mood, playing]);

  useEffect(() => {
    let isGone = false;

    const start = async () => {
      if (!box.current) {
        return;
      }

      const made = await startStage(box.current, load, {
        isCalm,
        mood: latest.current.mood.id,
      });

      if (isGone) {
        made?.dispose();

        return;
      }

      stage.current = made;
      made?.sing(latest.current.mood.id);
      made?.setPlaying(latest.current.playing);
      setLook(made ? "here" : "flat");
    };

    void start();

    return () => {
      isGone = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, [isCalm, load]);

  const style = { backgroundColor: mood.cover };

  if (look === "flat") {
    return (
      <div className="cover stage" style={style}>
        <TokkaeEmote key={mood.id} mood={mood.id} playing={playing} />
      </div>
    );
  }

  return (
    <button
      aria-label={t.jump}
      className="cover stage"
      data-look={look}
      onClick={() => stage.current?.jump()}
      style={style}
      type="button"
    >
      <span className="stage__box" ref={box} />
    </button>
  );
};
