/** One release of the landing page, newest first in CHANGELOG */
export interface ChangelogEntry {
  /** Lowercase and friendly, as Tokkae would say it */
  changes: readonly string[];
  /** ISO date the release went out */
  date: string;
  /**
   * The same notes in French, for visitors reading the site in French. Only
   * the newest entry is ever announced, so older ones can do without.
   */
  fr?: { changes: readonly string[]; title: string };
  title: string;
}

export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    changes: [
      "the calendars are sorted by religion, then by region, then the days everyone shares",
      "new ones to pick: sikh, taoist, orthodox, humanist, and halloween, black friday & co",
      "mother's, father's and grandparents' days are on their french dates, with a little star",
    ],
    date: "2026-12-22",
    fr: {
      changes: [
        "les calendriers sont rangés par religion, puis par région, puis les jours que tout le monde partage",
        "des nouveaux à choisir : sikhisme, taoïsme, orthodoxie, humanisme, et halloween, black friday et compagnie",
        "les fêtes des mères, des pères et des grands-parents sont aux dates françaises, avec une petite étoile",
      ],
      title: "plus de fêtes dans le calendrier",
    },
    title: "more to celebrate in the calendar",
  },
  {
    changes: [
      "the weather has its own icon for every sky now: fog, drizzle, snow, storms and all",
      "and a sun or a moon wherever the sky lets them peek through",
    ],
    date: "2026-12-19",
    fr: {
      changes: [
        "la météo a une icône pour chaque ciel maintenant : brouillard, bruine, neige, orages et tout le reste",
        "et un soleil ou une lune dès que le ciel les laisse passer",
      ],
      title: "la météo en quatorze icônes",
    },
    title: "the weather in fourteen icons",
  },
  {
    changes: [
      "the calendar shows a month at a time now: arrows to look ahead, dots when there's a lot on",
      "the moon is always there, so no month is ever empty",
      "and the apps in the launcher slide in as you flip through them",
    ],
    date: "2026-12-08",
    fr: {
      changes: [
        "le calendrier montre un mois à la fois : des flèches pour voir plus loin, des points quand il y a beaucoup",
        "la lune est toujours là, alors aucun mois n’est vide",
        "et les apps du lanceur glissent quand tu les fais défiler",
      ],
      title: "le calendrier tourne les pages",
    },
    title: "the calendar turns the page",
  },
  {
    changes: [
      "tools has a new icon in the launcher: a wrench and a hammer",
      "and a fresh picture, with anime & game food in it",
    ],
    date: "2026-11-23",
    fr: {
      changes: [
        "tools a une nouvelle icône dans le lanceur : une clé et un marteau",
        "et une nouvelle image, avec anime & game food dedans",
      ],
      title: "tools se refait une beauté",
    },
    title: "tools gets a makeover",
  },
  {
    changes: [
      "alma is in the launcher now, last, after the portfolio",
      "it's private: only the two of us get in, everyone else gets a polite no",
    ],
    date: "2026-11-18",
    fr: {
      changes: [
        "alma est dans le lanceur, en dernier, après le portfolio",
        "elle est privée : nous deux seulement, les autres reçoivent un gentil non",
      ],
      title: "alma arrive",
    },
    title: "alma moves in",
  },
  {
    changes: [
      "a festival calendar sits beside the apps now: moons and festivals from around the world",
      "prefer irma's music? the switch on top swaps it back to spotify",
      "two new apps up front: realms and tools",
    ],
    date: "2026-11-16",
    fr: {
      changes: [
        "un calendrier des fêtes est à côté des apps : lunes et fêtes du monde entier",
        "tu préfères la musique d’irma ? le bouton en haut remet spotify",
        "deux nouvelles apps en tête : realms et tools",
      ],
      title: "des lunes et des fêtes",
    },
    title: "moons and festivals",
  },
  {
    changes: [
      "every icon wears butter yellow now, irma's new accent colour",
      "app cards got rounder corners, and dark mode is a deeper matcha",
    ],
    date: "2026-11-11",
    fr: {
      changes: [
        "chaque icône porte du jaune beurre, la nouvelle couleur d’accent d’irma",
        "les cartes des apps ont des coins plus ronds, et le mode sombre est un matcha plus profond",
      ],
      title: "une touche de jaune",
    },
    title: "a dash of yellow",
  },
  {
    changes: [
      "the site speaks french now! press fr up top, or fr in irma's profile",
      "your pick follows you into irma's apps too",
    ],
    date: "2026-10-31",
    fr: {
      changes: [
        "le site parle français ! appuie sur fr en haut, ou sur fr dans le profil d’irma",
        "ton choix te suit aussi dans les apps d’irma",
      ],
      title: "bonjour !",
    },
    title: "bonjour!",
  },
  {
    changes: ["irma's profile window finds her visitor numbers again"],
    date: "2026-10-28",
    title: "a quick fix",
  },
  {
    changes: [
      "the eye in the footer shows how many people are here with you right now",
      "signed in, press your name up top to see your profile, and sign out from there",
    ],
    date: "2026-10-28",
    title: "who's here",
  },
  {
    changes: ["irma's paris app has its real name now: irma in paris!"],
    date: "2026-10-28",
    title: "irma in paris",
  },
  {
    changes: [
      "irma made a new app, paris live, and it's first in launcher.exe!",
      "the weather in paris, the next metro from any stop, and vélib' bikes nearby",
      "and a map of the restaurants irma has eaten at, with photos",
    ],
    date: "2026-10-28",
    title: "paris live",
  },
  {
    changes: [
      "irma's apps live in launcher.exe now, and the chat is ask_me.bot",
      "the arrows under the apps change colour when you point at them",
      "and the clock is paris.local again, like before",
    ],
    date: "2026-10-22",
    title: "launcher.exe",
  },
  {
    changes: [
      "every window has a real file name now: the chat is ask_me.exe and the clock is paris.ics",
      "fresh pictures of irma's apps, in their new headers",
    ],
    date: "2026-10-22",
    title: "real file names",
  },
  {
    changes: [
      "my desk has a proper header now, like irma's apps, with me in the corner!",
      "press the moon up top for dark matcha, and the sun to come back",
      "until you pick one, i follow what your device likes",
    ],
    date: "2026-10-21",
    title: "dark matcha",
  },
  {
    changes: [
      "my desk got a fresh coat of matcha, a little softer than before",
      "the switches and the city toggle turn matcha green when they're on",
    ],
    date: "2026-10-21",
    title: "a fresh coat of matcha",
  },
  {
    changes: [
      "psst… there's a chat button in the corner now!",
      "ask it anything about irma: her work, her studies, her apps",
      "it read her whole cv, so it knows even more than me",
    ],
    date: "2026-10-20",
    title: "ask about irma",
  },
  {
    changes: [
      "the cube went home… and my best friend coq came to play! cocorico!",
      "flip the playmate switch and coq struts in, crows hello and pecks at a picnic",
      "mini games moved to the front of my apps",
    ],
    date: "2026-10-19",
    title: "coq is here",
  },
  {
    changes: [
      "a new app moved in: mini games! spin a wheel of fortune",
      "and my ten songs are really here this time, press next to hear them",
    ],
    date: "2026-10-17",
    title: "mini games",
  },
  {
    changes: [
      "no music? i know ten songs now! press next or previous to pick one",
      "i sing with joy, happily, with love, heartbroken, angrily, in a rage…",
      "…under dark clouds, through tears, or peacefully, with flowers falling",
      "my cheeks got a warmer pink, and the page its new matcha colours",
    ],
    date: "2026-10-16",
    title: "ten songs for you",
  },
  {
    changes: [
      "theme variations are gone… goodbye little animals, you'll be missed",
      "but i have a new playmate! flip the switch and a cube comes out to play",
      "we still trade hearts, picnic, play tag and nap together",
      "surprise me went home too",
    ],
    date: "2026-10-15",
    title: "a cube to play with",
  },
  {
    changes: [
      "i take a little walk between everything i do now, no more rushing",
      "the apps open in a new tab, so you don't lose me",
      "paris got its proper fleur-de-lys",
    ],
    date: "2026-10-12",
    title: "a slower stroll",
  },
  {
    changes: [
      "a socials window, under the music: github, linkedin and irma's cv to download",
      "github and linkedin left my_apps to live there",
    ],
    date: "2026-10-11",
    title: "say hi elsewhere",
  },
  {
    changes: [
      "the theme colours can hide now: tap the little arrow by the switch",
      "your theme stays on, and i'll remember you hid them",
    ],
    date: "2026-10-11",
    title: "tidy colours",
  },
  {
    changes: [
      "new app in my_apps: the album cover maker!",
      "drop in a photo, add a title, and download your cover",
    ],
    date: "2026-10-11",
    title: "make an album cover",
  },
  {
    changes: [
      "turn on theme variations and i'll run over to meet my new buddy!",
      "we trade hearts, have picnics, play tag and nap together",
      "turn them off and i'll cry a little… but i'll be ok",
    ],
    date: "2026-10-09",
    title: "i made a friend",
  },
  {
    changes: [
      "no music? i'll sing for you instead",
      "i got a real mic stand and everything!",
    ],
    date: "2026-10-09",
    title: "tokkae sings",
  },
  {
    changes: [
      "when there's no music, i hang out in the player instead",
      "i might be napping, hunting bugs, typing… you never know!",
    ],
    date: "2026-10-09",
    title: "tokkae dj",
  },
  {
    changes: [
      "pull the corner of my_apps and it shows 2, 4 or 6 apps at once",
      "the apps have little screenshots now!",
      "the other windows don't stretch any more, but you can still drag them around",
    ],
    date: "2026-10-08",
    title: "my apps got roomier",
  },
  {
    changes: [
      "i don't follow your cursor around any more… unless you make me mad",
      "click me or drop me and i'll chase you for 10 whole seconds",
    ],
    date: "2026-10-06",
    title: "tokkae minds its own business",
  },
  {
    changes: [
      "click me, or pick me up and drop me, and i'll get mad and chase you… then i get sleepy",
      "new moves: i type at my pc, catch bugs with my tongue, and nap lying down",
      "drag the windows around by their title bars",
      "the theme panel is smaller: its colours float underneath when you turn it on",
      "github and linkedin moved into my human's profile",
      "the sun and moon now fit your screen",
    ],
    date: "2026-10-05",
    title: "tokkae has moods!",
  },
  {
    changes: [
      "hi, i'm tokkae! i live here now: i eat bugs, nap, and chase your cursor",
      "every window has a new title bar, and you can resize it from its corner",
      "one app at a time now: flip through them with the arrows",
      "the music player got a big album cover; click the song to open it on spotify",
      "say hi to the new profile and socials windows",
    ],
    date: "2026-10-05",
    title: "new windows!",
  },
];
