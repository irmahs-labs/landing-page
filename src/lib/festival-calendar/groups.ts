import type { GroupId, Words } from "./festivals";

/**
 * A calendar a visitor can add: a group of festivals. The Moon's phases are
 * always on, so they are not one to pick.
 */
export type CalendarId = GroupId;

export interface CalendarKind {
  id: CalendarId;
  /** Never a flag: some browsers show those as letters */
  emoji: string;
  name: Words;
  section: SectionId;
}

/** The headings the calendars are offered under, in order. */
export const SECTIONS = [
  {
    id: "belief",
    name: { en: "Religions & beliefs", fr: "Religions et convictions" },
  },
  { id: "region", name: { en: "Regions", fr: "Régions" } },
  { id: "everyone", name: { en: "For everyone", fr: "Pour tout le monde" } },
] as const satisfies readonly { id: string; name: Words }[];

type SectionId = (typeof SECTIONS)[number]["id"];

/** Every calendar, in the order they are offered. */
export const CALENDARS: readonly CalendarKind[] = [
  {
    emoji: "☸️",
    id: "buddhist",
    name: { en: "Buddhist", fr: "Bouddhisme" },
    section: "belief",
  },
  {
    emoji: "✝️",
    id: "christian",
    name: { en: "Christian", fr: "Christianisme" },
    section: "belief",
  },
  {
    emoji: "🕉️",
    id: "hindu",
    name: { en: "Hindu", fr: "Hindouisme" },
    section: "belief",
  },
  {
    emoji: "☪️",
    id: "islamic",
    name: { en: "Islamic", fr: "Islam" },
    section: "belief",
  },
  {
    emoji: "✡️",
    id: "jewish",
    name: { en: "Jewish", fr: "Judaïsme" },
    section: "belief",
  },
  {
    emoji: "☦️",
    id: "orthodox",
    name: { en: "Orthodox Christian", fr: "Christianisme orthodoxe" },
    section: "belief",
  },
  {
    emoji: "🪯",
    id: "sikh",
    name: { en: "Sikh", fr: "Sikhisme" },
    section: "belief",
  },
  {
    emoji: "☯️",
    id: "taoist",
    name: { en: "Taoist", fr: "Taoïsme" },
    section: "belief",
  },
  {
    emoji: "⚛️",
    id: "atheist",
    name: { en: "Atheist & humanist", fr: "Athéisme et humanisme" },
    section: "belief",
  },
  {
    emoji: "🌍",
    id: "region-africa",
    name: { en: "Africa", fr: "Afrique" },
    section: "region",
  },
  {
    emoji: "🌏",
    id: "region-asia",
    name: { en: "Asia", fr: "Asie" },
    section: "region",
  },
  {
    emoji: "🌎",
    id: "region-latin-america",
    name: { en: "Latin America", fr: "Amérique latine" },
    section: "region",
  },
  {
    emoji: "🎊",
    id: "cultural",
    name: { en: "Cultural traditions", fr: "Traditions culturelles" },
    section: "everyone",
  },
  {
    emoji: "🛍️",
    id: "commercial",
    name: { en: "Commercial holidays", fr: "Fêtes commerciales" },
    section: "everyone",
  },
];

/** The calendars there were before, and the ones their festivals are in now. */
const BEFORE = {
  africa: ["orthodox", "region-africa", "cultural"],
  "east-asia": ["region-asia"],
  "latin-america": ["christian", "region-latin-america"],
  nowruz: ["region-asia"],
  "south-asia": ["hindu"],
  "southeast-asia": ["buddhist"],
} satisfies Record<string, readonly CalendarId[]>;

const IDS = CALENDARS.map((calendar) => calendar.id);

/** What a new visitor starts with: none, the Moon alone, and the rest to add. */
export const DEFAULT_CALENDARS: readonly CalendarId[] = [];

/** Where a visitor's calendars are kept, as a JSON list of their ids */
export const CALENDARS_KEY = "festival-calendars";

/**
 * The calendars a visitor added, from what was saved: one from an older
 * version becomes those its festivals are in now, unknown ids are dropped
 * ("moon" among them), and anything unreadable falls back on none.
 */
export const calendarsFrom = (saved: string | null): CalendarId[] => {
  if (saved === null) {
    return [...DEFAULT_CALENDARS];
  }

  try {
    const list: unknown = JSON.parse(saved);

    if (!Array.isArray(list)) {
      return [...DEFAULT_CALENDARS];
    }

    return IDS.filter(
      (id) =>
        list.includes(id) ||
        Object.entries(BEFORE).some(
          ([old, now]) => list.includes(old) && now.some((one) => one === id)
        )
    );
  } catch {
    return [...DEFAULT_CALENDARS];
  }
};

/** Adds a calendar, or takes it off; the order stays the offered one. */
export const toggleCalendar = (
  chosen: readonly CalendarId[],
  id: CalendarId
): CalendarId[] =>
  IDS.filter((known) =>
    known === id ? !chosen.includes(id) : chosen.includes(known)
  );
