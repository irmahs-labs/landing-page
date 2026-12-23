import { CITY_IDS } from "./cities";
import type { CityId } from "./cities";
import { PIGEONS } from "./pigeons";

/** Where the collection is kept, in the browser it was made in */
export const COLLECTION_KEY = "pigeons";

/** How many pigeons can be caught in a day, the same one twice included */
export const PER_DAY = 2;

/** Where the day's catches are counted */
export const TODAY_KEY = "pigeons-today";

/** The day where the visitor is, such as "2026-12-23" */
const dayOf = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");

/** How many more can be caught today, going by what was saved, "2026-12-23 1" */
export const leftToday = (saved: string | null, now: Date) => {
  const [day, count] = (saved ?? "").split(" ");
  const caught = day === dayOf(now) ? Math.trunc(Number(count)) || 0 : 0;

  return Math.min(PER_DAY, Math.max(0, PER_DAY - caught));
};

/** What to save once there are this many left to catch today */
export const writeToday = (left: number, now: Date) =>
  `${dayOf(now)} ${PER_DAY - left}`;

/** When and where a pigeon was first caught, and how often since */
export interface Caught {
  at: number;
  city: CityId;
  times: number;
}

export type Collection = ReadonlyMap<string, Caught>;

const FIELD = " ";
const ENTRY = ",";

const entryOf = (line: string): [string, Caught][] => {
  const [id = "", at = "", place = "", times = ""] = line.split(FIELD);
  const city = CITY_IDS.find((known) => known === place);
  const caught = { at: Number(at), times: Number(times) };

  return city &&
    PIGEONS.some((pigeon) => pigeon.id === id) &&
    caught.at > 0 &&
    caught.times >= 1
    ? [[id, { ...caught, city }]]
    : [];
};

/** The collection as it was saved, without anything that isn't a pigeon */
export const readCollection = (saved: string | null): Collection =>
  new Map((saved ?? "").split(ENTRY).flatMap(entryOf));

/** One pigeon after another, such as "blue-bar 1766450000000 paris 3" */
export const writeCollection = (collection: Collection) =>
  [...collection]
    .map(([id, { at, city, times }]) => [id, at, city, times].join(FIELD))
    .join(ENTRY);

/** The collection with one more pigeon in it, or one more time the same */
export const withPigeon = (
  collection: Collection,
  id: string,
  { at, city }: Pick<Caught, "at" | "city">
): Collection => {
  const before = collection.get(id);

  return new Map([
    ...collection,
    [
      id,
      before ? { ...before, times: before.times + 1 } : { at, city, times: 1 },
    ],
  ]);
};

/** The last kind of pigeon to join the collection */
export const newestOf = (collection: Collection): string | null => {
  const [newest] = [...collection].toSorted(([, a], [, b]) => b.at - a.at);

  return newest?.[0] ?? null;
};
