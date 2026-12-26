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
  href: string;
  /**
   * Only its admins get in. It still has a tile, but the chat bot never
   * names it (src/lib/about-me.ts).
   */
  private?: boolean;
  /** Its icon in the dock, or its folder in the projects window */
  icon: string;
  name: string;
  /**
   * Opens in a new tab: an app with no way back to irmahs.dev in its header.
   * The others open in this one, so every app is a click from the next.
   */
  newTab?: boolean;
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
  app: Pick<AppLink, "desc" | "icon" | "name">,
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
      icon: "/icons/irma-in-paris.webp",
      name: "Irma in Paris",
    },
    "paris"
  ),
  hosted("realms", {
    desc: {
      en: "A collection of magical worlds.",
      fr: "Une collection de mondes magiques.",
    },
    icon: "/icons/realms.webp",
    name: "Realms",
  }),
  hosted("minigames", {
    desc: {
      en: "Games to play alone or with friends.",
      fr: "Des jeux, en solo ou entre amis.",
    },
    icon: "/icons/minigames.webp",
    name: "Mini Games",
  }),
  hosted("tools", {
    desc: {
      en: "Small tools for everyday and creative things.",
      fr: "De petits outils créatifs et du quotidien.",
    },
    icon: "/icons/tools.webp",
    name: "Tools",
  }),
  hosted("pantry-spinner", {
    desc: {
      en: "Meal ideas from what's in the pantry.",
      fr: "Des idées de repas avec ce qu’il y a dans le placard.",
    },
    icon: "/folders/pantry-spinner.webp",
    name: "What's in my pantry?",
  }),
  {
    ...hosted("tournament-leaderboard", {
      desc: {
        en: "Valorant tournament standings and stats.",
        fr: "Classements et statistiques de tournois Valorant.",
      },
      icon: "/folders/tournament-leaderboard.webp",
      name: "Tournament Leaderboard",
    }),
    newTab: true,
  },
  {
    deploys: { repo: "irmahs/Portfolio", workflow: "deploy.yml" },
    desc: {
      en: "Selected projects.",
      fr: "Une sélection de projets.",
    },
    icon: "/folders/portfolio.webp",
    href: "https://irmahs.github.io/Portfolio/",
    name: "Portfolio",
    newTab: true,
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
    icon: "/folders/alma.webp",
    href: "https://alma-housila.irmahs.dev",
    name: "Alma",
    newTab: true,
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
