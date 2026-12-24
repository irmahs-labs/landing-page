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

/** The calendars under one heading: id, emoji, and name in English and French. */
const under = (
  section: SectionId,
  calendars: readonly (readonly [CalendarId, string, string, string])[]
): CalendarKind[] =>
  calendars.map(([id, emoji, en, fr]) => ({
    emoji,
    id,
    name: { en, fr },
    section,
  }));

/** Every calendar, in the order they are offered. */
export const CALENDARS: readonly CalendarKind[] = [
  ...under("belief", [
    ["buddhist", "☸️", "Buddhist", "Bouddhisme"],
    ["christian", "✝️", "Christian", "Christianisme"],
    ["hindu", "🕉️", "Hindu", "Hindouisme"],
    ["islamic", "☪️", "Islamic", "Islam"],
    ["jewish", "✡️", "Jewish", "Judaïsme"],
    ["orthodox", "☦️", "Orthodox Christian", "Christianisme orthodoxe"],
    ["sikh", "🪯", "Sikh", "Sikhisme"],
    ["taoist", "☯️", "Taoist", "Taoïsme"],
    ["atheist", "⚛️", "Atheist & humanist", "Athéisme et humanisme"],
  ]),
  ...under("region", [
    ["region-africa", "🌍", "Africa", "Afrique"],
    ["region-asia", "🌏", "Asia", "Asie"],
    ["region-latin-america", "🌎", "Latin America", "Amérique latine"],
  ]),
  ...under("everyone", [
    ["cultural", "🎊", "Cultural traditions", "Traditions culturelles"],
    ["commercial", "🛍️", "Commercial holidays", "Fêtes commerciales"],
  ]),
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

/** What a new visitor starts with, beside the Moon: the ones for everyone. */
export const DEFAULT_CALENDARS: readonly CalendarId[] = [
  "cultural",
  "commercial",
];

/** Where a visitor's calendars are kept, as a JSON list of their ids */
export const CALENDARS_KEY = "festival-calendars";

/**
 * The calendars a visitor added, from what was saved: one from an older
 * version becomes those its festivals are in now, unknown ids are dropped
 * ("moon" among them), and anything unreadable falls back on the default. A
 * visitor who took every calendar off keeps none.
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
