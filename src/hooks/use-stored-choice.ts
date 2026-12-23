import { useCallback, useSyncExternalStore } from "react";

import { store } from "@/lib/storage";

const EVENT = "stored-choice";

/** Listens for a saved choice changing, in this tab or another */
export const subscribeStored = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
};

/** Saves a choice, and tells every hook reading it in this tab */
export const saveStored = (key: string, value: string) => {
  store.set(key, value);
  window.dispatchEvent(new Event(EVENT));
};

/** What is saved under a key: nothing on the server and until hydration */
export const useStored = (key: string) =>
  useSyncExternalStore(
    subscribeStored,
    () => store.get(key),
    () => null
  );

/**
 * One of `options`, remembered in localStorage. Renders `fallback` on the
 * server and until hydration, then the saved value.
 */
export const useStoredChoice = <T extends string>(
  key: string,
  options: readonly T[],
  fallback: T
) => {
  const saved = useStored(key);
  const value = options.find((o) => o === saved) ?? fallback;

  const set = useCallback((next: T) => saveStored(key, next), [key]);

  return [value, set] as const;
};
