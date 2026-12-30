import type { Language } from "./language-state";

type Text = Record<Language, string>;

export const MODES = ["light", "dark"] as const;

export type Mode = (typeof MODES)[number];

export const DEVICES = ["desktop", "phone"] as const;

export type Device = (typeof DEVICES)[number];

/** One page of a version, photographed on each device */
export interface Shot {
  /** What it shows, for the button that picks it and for screen readers */
  label: Text;
  /** The modes it has a picture in: some looks only ever had one */
  modes: readonly Mode[];
  scene: string;
}

/** One look an app has had */
export interface Version {
  name: Text;
  shots: readonly Shot[];
  /** The month it began, as YYYY-MM */
  since: string;
  /** Only the main technologies, the ones that tell it from the others */
  tech: readonly string[];
}

export interface ArchivedApp {
  name: string;
  /** Oldest first */
  versions: readonly Version[];
}

/** A name that reads the same in both languages */
const same = (text: string): Text => ({ en: text, fr: text });

const shot = (
  scene: string,
  en: string,
  fr = en,
  modes: readonly Mode[] = MODES
): Shot => ({ label: { en, fr }, modes, scene });

/** A picture in public/archive, or its small copy for the buttons */
export const pictureOf = (
  shown: Shot,
  mode: Mode,
  device: Device,
  small = false
) => `/archive/${small ? "thumbs/" : ""}${shown.scene}-${mode}-${device}.webp`;

/**
 * What a version has to show in a mode. One that never had that mode shows
 * the other, which is then the `mode` given back.
 */
export const shotsIn = (
  version: Version,
  wanted: Mode
): { mode: Mode; shots: readonly Shot[] } => {
  const shots = version.shots.filter((one) => one.modes.includes(wanted));

  return shots.length > 0
    ? { mode: wanted, shots }
    : { mode: wanted === "dark" ? "light" : "dark", shots: version.shots };
};

const REALMS = [
  ["draconia", "Court of Draconia"],
  ["book-of-shadows", "Book of Shadows"],
  ["meadow-of-faeoria", "Meadow of Faeoria"],
  ["kingdom-of-angkoria", "Kingdom of Angkoria"],
  ["cove-of-meridia", "Cove of Meridia"],
] as const;

/**
 * How each app has looked over time, from the Design Rework notes. To add a
 * version: its pictures in public/archive, named scene-mode-device.webp at
 * 1440 x 900 or 780 x 1688, `node scripts/archive-thumbs.mjs` for the small
 * ones, then an entry at the end of its app.
 */
export const ARCHIVE: readonly ArchivedApp[] = [
  {
    name: "Portfolio",
    versions: [
      {
        name: same("Blog"),
        shots: [
          shot("portfolio-v1-home", "Home page", "Page d’accueil", ["light"]),
        ],
        since: "2025-03",
        tech: ["Jekyll", "Markdown"],
      },
      {
        name: same("iPhone"),
        shots: [
          shot("portfolio-v2-iphone", "Phone view", "Vue téléphone"),
          shot("portfolio-v2-web", "Web view", "Vue web"),
        ],
        since: "2026-05",
        tech: ["HTML", "CSS", "JavaScript"],
      },
      {
        name: { en: "Paper map", fr: "Carte en papier" },
        shots: [shot("portfolio-v3-map", "The map", "La carte", ["light"])],
        since: "2026-12",
        tech: ["Astro", "TypeScript", "GSAP"],
      },
    ],
  },
  {
    name: "irmahs.dev",
    versions: [
      {
        name: { en: "Matcha with themes", fr: "Matcha à thèmes" },
        shots: [
          shot("landing-v1-amelie", "Amélie", "Amélie", ["light"]),
          shot("landing-v1-amaterasu", "Amaterasu", "Amaterasu", ["light"]),
          shot("landing-v1-tevy", "Tevy", "Tevy", ["light"]),
          shot("landing-v1-longxi", "Empress Longxi", "Empress Longxi", [
            "light",
          ]),
          shot(
            "landing-v1-cailleach",
            "The Cailleach Bheur",
            "The Cailleach Bheur",
            ["dark"]
          ),
        ],
        since: "2026-10",
        tech: ["HTML", "JavaScript", "→ Next.js"],
      },
      {
        name: { en: "Simple matcha", fr: "Matcha simple" },
        shots: [shot("landing-v2-home", "Home page", "Page d’accueil")],
        since: "2026-10",
        tech: ["Next.js", "CSS"],
      },
      {
        name: same("IrmaOS"),
        shots: [
          shot("landing-v3-day", "Paris by day", "Paris, le jour", ["light"]),
          shot("landing-v3-night", "Paris at night", "Paris, la nuit", [
            "dark",
          ]),
          shot("landing-v3-dusk", "Paris at dusk", "Paris, au crépuscule", [
            "dark",
          ]),
        ],
        since: "2026-12",
        tech: ["Next.js", "Canvas 2D", "three.js"],
      },
    ],
  },
  {
    name: "Tournament Leaderboard",
    versions: [
      {
        name: same("Alsace Arena"),
        shots: [shot("tournament-v1-leaderboard", "Leaderboard", "Classement")],
        since: "2026-06",
        tech: ["Next.js", "Tailwind CSS", "Supabase"],
      },
      {
        name: same("Tournament Leaderboard"),
        shots: [
          shot("tournament-v2-home", "Home page", "Page d’accueil"),
          shot(
            "tournament-v2-season",
            "Season leaderboard",
            "Classement de la saison"
          ),
        ],
        since: "2026-11",
        tech: ["Angular", "Spring Boot", "Postgres"],
      },
    ],
  },
  {
    name: "Realms",
    versions: [
      {
        name: { en: "Cards", fr: "Cartes" },
        shots: [shot("realms-v1-hub", "The hub", "L’accueil")],
        since: "2026-11",
        tech: ["React", "CSS"],
      },
      {
        name: { en: "3D islands", fr: "Îles en 3D" },
        shots: REALMS.map(([slug, name]) => shot(`realms-v2-${slug}`, name)),
        since: "2026-12",
        tech: ["React", "three.js"],
      },
      {
        name: { en: "Painted islands", fr: "Îles peintes" },
        shots: REALMS.map(([slug, name]) => shot(`realms-v3-${slug}`, name)),
        since: "2026-12",
        tech: ["React", "WebGL"],
      },
    ],
  },
  {
    name: "Court of Draconia",
    versions: [
      {
        name: same("Cute Matcha"),
        shots: [
          shot("draconia-v1-court", "The Court", "La cour"),
          shot("draconia-v1-draconoid", "Your draconoid", "Votre draconoïde"),
          shot("draconia-v1-ultimates", "Duo ultimates", "Ultimes en duo"),
        ],
        since: "2026-11",
        tech: ["React", "CSS", "SVG"],
      },
      {
        name: { en: "Carved stone", fr: "Pierre sculptée" },
        shots: [
          shot("draconia-v2-court", "The Court", "La cour"),
          shot("draconia-v2-rulers", "The rulers", "Les souverains"),
          shot("draconia-v2-draconoid", "Your draconoid", "Votre draconoïde"),
          shot("draconia-v2-ultimates", "Duo ultimates", "Ultimes en duo"),
        ],
        since: "2026-12",
        tech: ["React", "CSS", "WebP"],
      },
    ],
  },
];
