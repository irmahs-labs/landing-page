import type { Language } from "./language";
import type { WeatherReport } from "./weather";

/** Where the wind comes from, clockwise from the north */
const POINTS: Record<Language, readonly string[]> = {
  en: [
    "from the north",
    "from the north-east",
    "from the east",
    "from the south-east",
    "from the south",
    "from the south-west",
    "from the west",
    "from the north-west",
  ],
  fr: [
    "de nord",
    "de nord-est",
    "d’est",
    "de sud-est",
    "de sud",
    "de sud-ouest",
    "d’ouest",
    "de nord-ouest",
  ],
};

const NAMES: Record<Language, string> = { en: "Wind", fr: "Vent" };

export interface Wind {
  /** Where it comes from, in eighths of a turn from the north; null if still */
  point: number | null;
  /** "12 km/h" */
  speed: string;
  /** In full, for a screen reader: "Wind from the north-east, 12 km/h" */
  spoken: string;
}

/** The wind as the clock window shows it, or null if it wasn't measured */
export const windOf = (
  report: WeatherReport | undefined,
  language: Language
): Wind | null => {
  if (report?.wind === undefined) {
    return null;
  }

  const { wind, windFrom } = report;
  const speed = `${Math.round(wind)}\u00A0km/h`;

  // Still air comes from nowhere
  const point =
    windFrom === undefined || Math.round(wind) === 0
      ? null
      : Math.round(windFrom / 45) % 8;

  const from = point === null ? "" : ` ${POINTS[language][point]}`;

  return { point, speed, spoken: `${NAMES[language]}${from}, ${speed}` };
};
