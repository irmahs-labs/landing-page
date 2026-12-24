"use client";

import { useEffect, useMemo, useRef } from "react";

import type { Anim } from "@/lib/tokkae";
import { ANIMS, FRAMES } from "@/lib/tokkae";

import { Sprite } from "./tokkae";

const FRAME_MS = 200;

/**
 * Tokkae in pixels, singing at a mic stand on loop, for browsers that can't
 * draw her in 3D. While she isn't playing she holds the first frame.
 */
export const TokkaeEmote = ({
  anim,
  playing,
}: {
  anim: Anim;
  playing: boolean;
}) => {
  const root = useRef<HTMLSpanElement>(null);

  // Each distinct frame drawn once, and the loop as positions in that list
  const { drawn, loop } = useMemo(() => {
    const frames = ANIMS[anim];
    const unique = [...new Set(frames)];

    return { drawn: unique, loop: frames.map((id) => unique.indexOf(id)) };
  }, [anim]);

  useEffect(() => {
    const el = root.current;

    if (!el || !playing) {
      return;
    }

    const frames = [...el.querySelectorAll("svg")];
    let step = 0;

    const timer = setInterval(() => {
      frames[loop[step % loop.length] ?? 0]?.classList.add("is-off");
      step += 1;
      frames[loop[step % loop.length] ?? 0]?.classList.remove("is-off");
    }, FRAME_MS);

    return () => {
      clearInterval(timer);
      // Back to the first, for the next time she sings
      frames[loop[step % loop.length] ?? 0]?.classList.add("is-off");
      frames[loop[0] ?? 0]?.classList.remove("is-off");
    };
  }, [loop, playing]);

  return (
    <span aria-hidden="true" className="emote" key={anim} ref={root}>
      {drawn.map((id, i) => (
        <Sprite hidden={i !== loop[0]} key={id} rows={FRAMES[id] ?? []} />
      ))}
    </span>
  );
};
