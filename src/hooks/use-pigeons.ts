import { useCallback, useMemo, useSyncExternalStore } from "react";

import type { CityId } from "@/lib/cities";
import {
  COLLECTION_KEY,
  leftToday,
  PER_DAY,
  readCollection,
  TODAY_KEY,
  withPigeon,
  writeCollection,
  writeToday,
} from "@/lib/pigeon-collection";
import { store } from "@/lib/storage";

import { saveStored, subscribeStored } from "./use-stored-choice";

const useStored = (key: string) =>
  useSyncExternalStore(
    subscribeStored,
    () => store.get(key),
    () => null
  );

/**
 * The pigeons caught in this browser, how many more can be caught today, and
 * how to add one
 */
export const usePigeons = (now: Date | null) => {
  const saved = useStored(COLLECTION_KEY);
  const today = useStored(TODAY_KEY);
  const collection = useMemo(() => readCollection(saved), [saved]);

  /**
   * How often this pigeon has been caught now and how many are left today, or
   * null if today's are all caught. Read again each time: another tab may
   * have caught some.
   */
  const keep = useCallback((id: string, city: CityId) => {
    const at = new Date();
    const before = leftToday(store.get(TODAY_KEY), at);

    if (before === 0) {
      return null;
    }

    const left = before - 1;

    const next = withPigeon(readCollection(store.get(COLLECTION_KEY)), id, {
      at: at.getTime(),
      city,
    });

    saveStored(TODAY_KEY, writeToday(left, at));
    saveStored(COLLECTION_KEY, writeCollection(next));

    return { left, times: next.get(id)?.times ?? 1 };
  }, []);

  return { collection, keep, left: now ? leftToday(today, now) : PER_DAY };
};
