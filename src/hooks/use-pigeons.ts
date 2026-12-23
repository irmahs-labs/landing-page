import { useMemo } from "react";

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

import { saveStored, useStored } from "./use-stored-choice";

/**
 * Adds a pigeon to the collection: how often it has been caught now and how
 * many are left today, or null if today's are all caught. Read from what is
 * saved right now, as another tab may have caught some.
 */
export const keepPigeon = (id: string, city: CityId) => {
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
};

/** The pigeons caught in this browser, and how many more can be today */
export const usePigeons = (now: Date | null) => {
  const saved = useStored(COLLECTION_KEY);
  const today = useStored(TODAY_KEY);
  const collection = useMemo(() => readCollection(saved), [saved]);

  return { collection, left: now ? leftToday(today, now) : PER_DAY };
};
