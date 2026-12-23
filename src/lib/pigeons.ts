import { weighted } from "./format";
import type { Language } from "./language";

/** From the ones seen every day to the one hardly ever */
export const RARITIES = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary",
] as const;

export type Rarity = (typeof RARITIES)[number];

export interface Pigeon {
  /** Which of the three on the sheet of flying ones: blue, white or brown */
  flight: 0 | 1 | 2;
  /** Its picture in public/pigeons, and its name in the saved collection */
  id: string;
  name: Record<Language, string>;
  /** What says how rare it is, whatever its colour */
  pattern: string;
  rarity: Rarity;
}

/** In the order of the scene's sheet of pigeons */
const COLORS = [
  { en: "Ash red", flight: 2, fr: "Rouge cendré", id: "ash-red" },
  { en: "Blue", flight: 0, fr: "Bleu", id: "blue" },
  { en: "Brown", flight: 2, fr: "Brun", id: "brown" },
  {
    en: "Pale ash red",
    flight: 1,
    fr: "Rouge cendré pâle",
    id: "dilute-ash-red",
  },
  { en: "Pale blue", flight: 0, fr: "Bleu pâle", id: "dilute-blue" },
  { en: "Pale brown", flight: 2, fr: "Brun pâle", id: "dilute-brown" },
] as const;

/** The one pattern that comes in more kinds, with flecks of another colour */
const ALMOND = {
  en: "almond",
  fr: "amande",
  id: "almond",
  rarity: "common",
} as const;

/**
 * How rare each pattern is, the same in every colour. Irma's own choice for the
 * game, not a count of real pigeons. Also in the order of the sheet.
 */
const PATTERNS = [
  { en: "barless", fr: "sans barre", id: "barless", rarity: "epic" },
  { en: "bar", fr: "barré", id: "bar", rarity: "common" },
  { en: "check", fr: "écaillé", id: "check", rarity: "common" },
  { en: "T-check", fr: "écaillé foncé", id: "t-check", rarity: "uncommon" },
  { en: "spread", fr: "uni", id: "spread", rarity: "uncommon" },
  { en: "pied", fr: "pie", id: "pied", rarity: "epic" },
  { en: "grizzle", fr: "grison", id: "grizzle", rarity: "common" },
  ALMOND,
  {
    en: "white stencil",
    fr: "barré blanc",
    id: "white-stencil",
    rarity: "rare",
  },
  {
    en: "bronze stencil",
    fr: "écaillé bronze",
    id: "bronze-stencil",
    rarity: "uncommon",
  },
  { en: "indigo", fr: "indigo", id: "indigo", rarity: "epic" },
  { en: "opal", fr: "opale", id: "opal", rarity: "epic" },
  { en: "smoky", fr: "fumé", id: "smoky", rarity: "uncommon" },
  { en: "dirty", fr: "charbonné", id: "dirty", rarity: "common" },
  {
    en: "white head",
    fr: "à tête blanche",
    id: "white-head",
    rarity: "rare",
  },
  {
    en: "white tail",
    fr: "à queue blanche",
    id: "white-tail",
    rarity: "rare",
  },
  {
    en: "white wings",
    fr: "à ailes blanches",
    id: "white-wings",
    rarity: "rare",
  },
  {
    en: "white chest",
    fr: "à poitrine blanche",
    id: "white-middle",
    rarity: "rare",
  },
  { en: "mottle", fr: "moucheté", id: "mottle", rarity: "uncommon" },
] as const;

/** The one with no colour at all, last on the sheet */
const WHITE: Pigeon = {
  flight: 1,
  id: "white",
  name: { en: "White", fr: "Blanc" },
  pattern: "white",
  rarity: "legendary",
};

/** Every pigeon, in the order of the scene's sheet of them */
const byColor = COLORS.map((color) => [
  ...PATTERNS.map((pattern) => ({
    flight: color.flight,
    id: `${color.id}-${pattern.id}`,
    name: {
      en: `${color.en} ${pattern.en}`,
      fr: `${color.fr} ${pattern.fr}`,
    },
    pattern: pattern.id,
    rarity: pattern.rarity,
  })),
  // The original almond already has flecks matching its body colour.
  ...COLORS.flatMap((mark) =>
    mark.id === color.id
      ? []
      : [
          {
            flight: color.flight,
            id: `${color.id}-${mark.id}-${ALMOND.id}`,
            name: {
              en: `${color.en} ${ALMOND.en} · ${mark.en.toLowerCase()} flecks`,
              fr: `${color.fr} ${ALMOND.fr} · touches de ${mark.fr.toLowerCase()}`,
            },
            pattern: ALMOND.id,
            rarity: ALMOND.rarity,
          },
        ]
  ),
]);

export const PIGEONS: readonly Pigeon[] = [...byColor.flat(), WHITE];

/**
 * The collection's board: the six colours of each pattern on one row, from the
 * common patterns down to the white one.
 */
export const COLLECTION_ORDER: readonly Pigeon[] = [
  ...(byColor[0] ?? []).flatMap((_, i) =>
    byColor.flatMap((row) => row[i] ?? [])
  ),
  WHITE,
].toSorted((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));

/** How many in a hundred of those that land are of each rarity */
const CHANCES: Record<Rarity, number> = {
  common: 55,
  epic: 4.5,
  legendary: 0.5,
  rare: 10,
  uncommon: 30,
};

/**
 * Each pigeon's own chance: its rarity's, shared between the patterns of that
 * rarity, then between the pigeons of its pattern. Almond comes in more kinds
 * than the others, but no more often.
 */
const WEIGHTS = PIGEONS.map(({ pattern, rarity }) => {
  const alike = PIGEONS.filter((other) => other.rarity === rarity);
  const patterns = new Set(alike.map((other) => other.pattern)).size;
  const kinds = alike.filter((other) => other.pattern === pattern).length;

  return CHANCES[rarity] / patterns / kinds;
});

/**
 * The next pigeon to land, by its place in PIGEONS: any but `taken`, those
 * already there or in the collection. Null once none is left.
 */
export const pickPigeon = (
  taken: ReadonlySet<number>,
  random?: () => number
): number | null => {
  const bird = weighted(
    WEIGHTS.map((weight, i) => (taken.has(i) ? 0 : weight)),
    random
  );

  return bird < 0 ? null : bird;
};
