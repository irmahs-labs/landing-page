"use client";

import { useEffect, useState } from "react";

import type { MoodId } from "@/lib/moods";
import { songFrame, STORY } from "@/lib/pixel-songs";

import { Sprite } from "./tokkae";

const FRAME_MS = 200;

/**
 * Tokkae in pixels, singing a mood's story on loop, for browsers that can't
 * draw her in 3D. While she isn't playing the picture holds still.
 */
export const TokkaeEmote = ({
  mood,
  playing,
}: {
  mood: MoodId;
  playing: boolean;
}) => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!playing) {
      return;
    }

    const timer = setInterval(
      () => setFrame((now) => (now + 1) % STORY),
      FRAME_MS
    );

    return () => clearInterval(timer);
  }, [playing]);

  return (
    <span aria-hidden="true" className="emote">
      <Sprite rows={songFrame(mood, frame)} />
    </span>
  );
};
