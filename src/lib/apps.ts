import type { Language } from "./language";

/**
 * Where GitHub records the app's deploys: the successful runs of a deploy
 * workflow, or the deployments to an environment (as Vercel makes them)
 */
export type DeploySource = { repo: string } & (
  | { workflow: string }
  | { environment: string }
);

export interface AppLink {
  /**
   * Where its last deploy is read from, for the date on its tile. None for
   * an app in a private repo, which GitHub won't tell a stranger about.
   */
  deploys?: DeploySource;
  /** What it does, in each of the site's languages */
  desc: Record<Language, string>;
  /** Its folder in the projects window: a colour and a logo of its own */
  folder?: string;
  href: string;
  /**
   * Only its admins get in. It still has a tile, but the chat bot never
   * names it (src/lib/about-me.ts).
   */
  private?: boolean;
  /** Its icon, a 24-grid path drawn at 2px on the yellow accent */
  icon: string;
  name: string;
  /** A screenshot of the app in public/apps, when there is one to show */
  shot?: string;
}

/**
 * An app on its own irmahs.dev subdomain: its repo in irmahs-labs, its
 * Deploy workflow and its screenshot all go by the same name. `subdomain`
 * is for an app whose address is shorter than that name.
 */
const hosted = (
  slug: string,
  app: Pick<AppLink, "desc" | "folder" | "icon" | "name">,
  subdomain = slug
): AppLink => ({
  ...app,
  deploys: { repo: `irmahs-labs/${slug}`, workflow: "deploy.yml" },
  href: `https://${subdomain}.irmahs.dev`,
  shot: `/apps/${slug}.jpg`,
});

export const APPS: readonly AppLink[] = [
  hosted(
    "irma-in-paris",
    {
      desc: {
        en: "Transport, weather and places in Paris.",
        fr: "Transports, météo et adresses à Paris.",
      },
      // The app's own logo: a little metro train, seen from the front
      icon: "M7 3 H17 A3 3 0 0 1 20 6 V15 A3 3 0 0 1 17 18 H7 A3 3 0 0 1 4 15 V6 A3 3 0 0 1 7 3 Z M7 7 H17 V11 H7 Z M8 14.5 H8.01 M16 14.5 H16.01 M8 18 L6 21 M16 18 L18 21",
      name: "Irma in Paris",
    },
    "paris"
  ),
  hosted("realms", {
    desc: {
      en: "A collection of magical worlds.",
      fr: "Une collection de mondes magiques.",
    },
    // The app's own logo: an arched portal, a star shining through it
    icon: "M6 21 V11 A6 6 0 0 1 18 11 V21 M4 21 H20 M12 11 L12.9 13.1 L15 14 L12.9 14.9 L12 17 L11.1 14.9 L9 14 L11.1 13.1 Z",
    name: "Realms",
  }),
  hosted("minigames", {
    desc: {
      en: "Games to play alone or with friends.",
      fr: "Des jeux, en solo ou entre amis.",
    },
    // The app's own logo: a die showing five
    icon: "M7 3 H17 A4 4 0 0 1 21 7 V17 A4 4 0 0 1 17 21 H7 A4 4 0 0 1 3 17 V7 A4 4 0 0 1 7 3 Z M8 8 H8.01 M16 8 H16.01 M12 12 H12.01 M8 16 H8.01 M16 16 H16.01",
    name: "Mini Games",
  }),
  hosted("tools", {
    desc: {
      en: "Small tools for everyday and creative things.",
      fr: "De petits outils créatifs et du quotidien.",
    },
    // The app's own logo: a wrench and a hammer crossed, the wrench's open
    // jaw top left, wide enough not to read as a fork, and the hammer's head
    // top right
    icon: "M4.51 9.5 A3.4 3.4 0 1 0 8.2 5.81 M10.3 11.6 L18.72 20.02 M15.18 10.12 L5.28 20.02 M14.83 4.81 L20.49 10.47 L18.01 12.95 L12.35 7.29 Z",
    name: "Tools",
  }),
  hosted("pantry-spinner", {
    desc: {
      en: "Meal ideas from what's in the pantry.",
      fr: "Des idées de repas avec ce qu’il y a dans le placard.",
    },
    folder: "/folders/pantry-spinner.webp",
    // The app's own logo: a little slot machine, its lever on the right
    icon: "M5 4 H15 A2 2 0 0 1 17 6 V18 A2 2 0 0 1 15 20 H5 A2 2 0 0 1 3 18 V6 A2 2 0 0 1 5 4 Z M5.5 9 H14.5 V14 H5.5 Z M8.5 9 V14 M11.5 9 V14 M7 6.5 H13 M7 17 H13 M17 13 H20 V7 M20 3 A1.5 1.5 0 1 0 20 6 A1.5 1.5 0 1 0 20 3 Z",
    name: "What's in my pantry?",
  }),
  hosted("tournament-leaderboard", {
    desc: {
      en: "Valorant tournament standings and stats.",
      fr: "Classements et statistiques de tournois Valorant.",
    },
    folder: "/folders/tournament-leaderboard.webp",
    // The app's own logo: a chevron climbing inside a hexagon
    icon: "M12 2 L21 7 V17 L12 22 L3 17 V7 Z M8 14.5 L12 10.5 L16 14.5",
    name: "Tournament Leaderboard",
  }),
  {
    deploys: { repo: "irmahs/Portfolio", workflow: "deploy.yml" },
    desc: {
      en: "Selected projects.",
      fr: "Une sélection de projets.",
    },
    folder: "/folders/portfolio.webp",
    href: "https://irmahs.github.io/Portfolio/",
    icon: "M4 5 A2 2 0 0 1 6 3 H20 V19 H6 A2 2 0 0 0 4 21 Z M4 19 A2 2 0 0 1 6 17 H20",
    name: "Portfolio",
    shot: "/apps/portfolio.jpg",
  },
  // Private: only the two people it is for get past the sign-in, everyone
  // else sees "This app is private" (irmahs-labs/auth). So no screenshot,
  // and no deploy date: its repo is private too.
  {
    desc: {
      en: "A private story.",
      fr: "Une histoire privée.",
    },
    folder: "/folders/alma.webp",
    href: "https://alma-housila.irmahs.dev",
    // The app's own logo: our story as a book, with a heart on the cover
    icon: "M6 3 H18 A1 1 0 0 1 19 4 V21 H7 A2 2 0 0 1 5 19 V4 A1 1 0 0 1 6 3 Z M5 19 A2 2 0 0 1 7 17 H19 M12 13.5 L9.2 10.7 A1.9 1.9 0 0 1 12 8.2 A1.9 1.9 0 0 1 14.8 10.7 Z",
    name: "Alma",
    private: true,
  },
];

/** The four that sit in the dock, in its order */
const IN_DOCK = ["Realms", "Tools", "Mini Games", "Irma in Paris"];

export const DOCK_APPS: readonly AppLink[] = IN_DOCK.flatMap((name) =>
  APPS.filter((app) => app.name === name)
);

/** The others, in the projects window */
export const PROJECTS: readonly AppLink[] = APPS.filter(
  (app) => !IN_DOCK.includes(app.name)
);
