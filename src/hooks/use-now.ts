import { useSyncExternalStore } from "react";

const subscribe = (onTick: () => void) => {
  const id = setInterval(onTick, 1000);

  return () => clearInterval(id);
};

const serverSnapshot = () => null;

/** The current time in whole steps, so it only changes once per step */
const useTimeIn = (stepMs: number) => {
  const steps = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / stepMs),
    serverSnapshot
  );

  return steps === null ? null : new Date(steps * stepMs);
};

/** The current time, ticking every second; null while rendering on the server */
export const useNow = () => useTimeIn(1000);

/** The same to the minute, for a page that shows no seconds */
export const useMinute = () => useTimeIn(60_000);
