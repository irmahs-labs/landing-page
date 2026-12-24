import type { Language } from "./language";

/**
 * Tokkae, the pixel gecko, from the Tokkae design system: a 12 × 13 sprite
 * drawn into an 18 × 17 frame that leaves room for its props (the bug, the
 * pc, the z's). Every frame is composed from a base sprite plus pixel edits
 * and props, never a new drawing. The base faces right.
 */

// Tokkae's colours, every one a Cute Matcha colour (its token in brackets)
const PALETTE = {
  // Romduol (gold)
  O: "#f2d27a",
  // Bubble (white)
  W: "#ffffff",
  // Belly (cream)
  b: "#fff3cf",
  // Spots (moss)
  d: "#5c8f48",
  // Body (accent-soft)
  g: "#b8d970",
  // Eyes (on-accent)
  k: "#2f3b34",
  // Blush (terracotta)
  p: "#d9786a",
  // Heart (danger)
  r: "#f0675c",
  // Tongue (terracotta)
  t: "#d9786a",
  // Screen (focus)
  w: "#4a7fc0",
  // The bug and the mic, drawn in eyes
  x: "#2f3b34",
  // Z's, sparkles and keys (belly)
  z: "#fff3cf",
} satisfies Record<string, string>;

export const GRID_W = 18;
export const GRID_H = 17;

const STAND = [
  "..gggggbg...",
  ".gggdgbObg..",
  ".gdggggbgg..",
  ".ggkgggkgg..",
  ".ppgggggpp..",
  "..pgggggp...",
  "...ddOdd....",
  ".dggbbbggd..",
  "...gbbbg...g",
  "...gbbbg..g.",
  "...ggbgggg..",
  "...ggggg....",
  "..dd...dd...",
];

// Lying down, for naps
const LIE = [
  "...........g..",
  "............g.",
  "..gggggbg....g",
  ".gggdgbObg...g",
  ".gdggggbgggggg",
  ".gkkgggkkggggg",
  ".ppgggggppgggg",
  "..pgggggpggggg",
  "..ggd.dgggddg.",
];

// Side on, facing the pc, for typing
const SIDE = [
  "....gbggg..",
  "...gbObggg.",
  "..gggbggggg",
  "..ggggggkgg",
  "..gggppgggg",
  "...gggpggg.",
  "....ddddO..",
  "....gggbbgd",
  "g...gggggd.",
  ".g..gggbb..",
  "..ggggggb..",
  "....gggggdd",
];

const SIDE_B = [
  ...SIDE.slice(0, 7),
  "....gggggd.",
  "g...gggbbgd",
  ...SIDE.slice(9),
];

export const HEART = ["rr.rr", "rrrrr", ".rrr.", "..r.."];

// An eighth note: flag top right, head bottom left
const NOTE = [".kk", ".k.", ".k.", "kk."];

/** A pixel: row, column, colour key */
type Px = readonly [number, number, string];

interface FrameSpec {
  dx?: number;
  dy?: number;
  /** Pixels changed on the sprite, in sprite coordinates */
  edits?: readonly Px[];
  /** Props drawn over everything, in frame coordinates */
  extra?: readonly Px[];
  /**
   * The standing sprite's head, moved a pixel on its body: down for a nod, up
   * to reach a note, and to either side
   */
  head?: { x?: number; y?: number };
  sprite?: readonly string[];
  /** Props drawn behind the sprite, in frame coordinates */
  under?: readonly Px[];
}

const box = (y: number, x: number, w: number, h: number, ch: string) => {
  const out: Px[] = [];

  for (let j = 0; j < h; j += 1) {
    for (let i = 0; i < w; i += 1) {
      out.push([y + j, x + i, ch]);
    }
  }

  return out;
};

const stamp = (sprite: readonly string[], x0: number, y0: number) => {
  const out: Px[] = [];

  for (const [y, row] of sprite.entries()) {
    for (const [x, ch] of [...row].entries()) {
      if (ch !== ".") {
        out.push([y0 + y, x0 + x, ch]);
      }
    }
  }

  return out;
};

const rep = (f: FrameSpec, n: number): FrameSpec[] =>
  Array.from({ length: n }, () => f);

const paint = (pts: readonly (readonly [number, number])[], ch: string) =>
  pts.map(([y, x]): Px => [y, x, ch]);

const z = (pts: readonly (readonly [number, number])[]) => paint(pts, "z");

const bubble = (y: number, x: number, n: number): Px[] => {
  if (n === 1) {
    return [[y, x, "W"]];
  }

  if (n === 2) {
    return box(y, x, 2, 2, "W");
  }

  return [
    [y, x + 1, "W"],
    [y + 1, x, "W"],
    [y + 1, x + 2, "W"],
    [y + 2, x + 1, "W"],
  ];
};

const blink: Px[] = [
  [3, 3, "g"],
  [3, 7, "g"],
];

const shut: Px[] = [
  [3, 2, "k"],
  [3, 3, "k"],
  [3, 7, "k"],
  [3, 8, "k"],
];

const raisedArm: Px[] = [
  [7, 8, "."],
  [7, 9, "."],
  [6, 8, "g"],
  [5, 9, "d"],
];

const tailSwung: Px[] = [
  [10, 9, "g"],
  [9, 10, "."],
  [8, 11, "."],
  [10, 10, "g"],
  [10, 11, "g"],
];

const stepping: Px[] = [
  [12, 2, "."],
  [12, 4, "d"],
  [12, 8, "."],
  [12, 6, "d"],
];

const tongue = (n: number): Px[] =>
  Array.from({ length: n }, (_, i): Px => [5, 9 + i, "t"]);

const bug = (y: number, x: number): Px[] => [[y, x, "x"]];
const heart = (x: number, y: number) => stamp(HEART, x, y);

const note = (x: number, y: number, ch: string): Px[] =>
  stamp(NOTE, x, y).map(([py, px]): Px => [py, px, ch]);

// The angry emote, on the standing sprite: slanted brows, red cheeks, a mark
const fuming: Px[] = [
  [2, 2, "k"],
  [3, 3, "k"],
  [2, 8, "k"],
  [3, 7, "k"],
  [4, 1, "r"],
  [4, 2, "r"],
  [4, 8, "r"],
  [4, 9, "r"],
  [5, 2, "r"],
  [5, 8, "r"],
];

const angerMark: Px[] = [
  [0, 13, "r"],
  [0, 15, "r"],
  [1, 14, "r"],
  [2, 13, "r"],
  [2, 15, "r"],
];

const pc = [
  ...box(5, 13, 5, 7, "k"),
  ...box(6, 14, 3, 5, "w"),
  ...box(12, 15, 1, 3, "k"),
  ...box(15, 14, 3, 1, "k"),
];

const keys = box(12, 9, 4, 1, "k");

// Singing, in frame coordinates: a mic stand to the right of Tokkae's face
const micStand: Px[] = [
  ...box(6, 13, 2, 2, "x"),
  [6, 13, "W"],
  ...box(8, 14, 1, 7, "k"),
  ...box(15, 12, 5, 1, "k"),
];

// The right arm reaching out to hold the stand, in sprite coordinates
const holdingStand: Px[] = [
  [7, 9, "g"],
  [7, 10, "g"],
  [7, 11, "d"],
];

// Surprise, in frame coordinates: a red "!" up by the top of its head
const bang: Px[] = [...box(0, 13, 1, 3, "r"), [4, 13, "r"]];

// Crying, on the standing sprite: eyes squeezed shut, tears on its cheeks
const sobbing: Px[] = [...shut, [4, 3, "w"], [4, 7, "w"]];

// Tears spraying out to both sides, in frame coordinates, in three stages
const tearsA = paint(
  [
    [5, 2],
    [5, 12],
  ],
  "w"
);

const tearsB = paint(
  [
    [5, 2],
    [6, 1],
    [5, 12],
    [6, 13],
  ],
  "w"
);

const tearsC = paint(
  [
    [6, 1],
    [8, 0],
    [6, 13],
    [8, 14],
  ],
  "w"
);

const screen = (pts: readonly (readonly [number, number])[]): Px[] => [
  ...pc,
  ...z(pts),
];

// ---------- songs ----------
// Every song is one loop of sixteen frames, two seconds: Tokkae at the mic
// stand with a note rising on the right, and the song's own way of moving and
// its own props, in the free space on the left, along the top and on the
// floor, in frame coordinates.

const SONG_FRAMES = 16;

/** The value for frame i of a list that is gone through again and again */
const at = <const T extends readonly [unknown, ...unknown[]]>(
  list: T,
  i: number
): T[number] => list[i % list.length] ?? list[0];

/** Where a note floats, wavering as it rises, one place per frame */
const NOTE_PATH = [
  [15, 3],
  [15, 2],
  [15, 1],
  [14, 0],
  [14, -1],
  [14, -2],
  [15, -3],
  [15, -4],
] as const;

// The body, as edits on the standing sprite

/** Eyes smiling: a little arch over each */
const smiling = paint(
  [
    [3, 1],
    [2, 2],
    [2, 8],
    [3, 9],
  ],
  "k"
);

// The free arm, on the left: up in the air, and with its hand on its heart
const armUp: Px[] = [
  [7, 1, "."],
  [6, 1, "g"],
  [5, 0, "d"],
];

const handOnHeart: Px[] = [
  [7, 1, "."],
  [8, 2, "g"],
  [8, 3, "g"],
  [8, 4, "d"],
];

const toeUp: Px[] = [
  [12, 8, "."],
  [11, 8, "d"],
];

const footUp: Px[] = [
  [12, 2, "."],
  [12, 3, "."],
  [11, 1, "d"],
  [11, 2, "d"],
];

const tailHalfway: Px[] = [
  [9, 10, "."],
  [8, 11, "."],
  [10, 10, "g"],
  [9, 11, "g"],
];

/** The tail going down and up again, `slow` frames in each place */
const swaying = (i: number, slow = 2) =>
  at([[], tailHalfway, tailSwung, tailHalfway], Math.floor(i / slow));

/** A foot keeping time, twice a second */
const tapping = (i: number) => (i % 4 >= 2 ? toeUp : []);

interface SongStyle {
  /** What's drawn behind Tokkae on frame i, in frame coordinates */
  back?: (i: number) => readonly Px[];
  /** The body on frame i, as edits on the standing sprite */
  body: (i: number) => readonly (readonly Px[])[];
  /** How high Tokkae is off the floor on frame i: 0, or less for higher */
  hop?: (i: number) => number;
  /** How far the head is moved on its body on frame i: across, then down */
  head?: (i: number) => readonly [number, number];
  /** The first note's colour, then the second's */
  notes: readonly [string, string];
  /** What's drawn in front of Tokkae on frame i, in frame coordinates */
  props?: (i: number) => readonly Px[];
  /** The notes sink instead of rising */
  sinking?: boolean;
}

const song = ({
  back = () => [],
  body,
  head = () => [0, 0],
  hop = () => 0,
  notes,
  props = () => [],
  sinking = false,
}: SongStyle): FrameSpec[] =>
  Array.from({ length: SONG_FRAMES }, (_, i) => {
    const half = NOTE_PATH.length;
    const step = i % half;
    const [noteX, noteY] = at(NOTE_PATH, sinking ? half - 1 - step : step);
    const [x, y] = head(i);

    return {
      dy: hop(i),
      edits: [...holdingStand, ...body(i).flat()],
      extra: [
        ...props(i),
        ...micStand,
        ...note(noteX, noteY, i < half ? notes[0] : notes[1]),
      ],
      head: { x, y },
      under: back(i),
    };
  });

// sing: a nod on every beat, then the long note, head up and arm in the air
const isLongNote = (i: number) => i >= 8 && i <= 13;

// joy: jumping under a sun in the corner, its rays turning
const JUMP = [0, -1, -2, -2, -2, -1, 0, 0] as const;

const sun = (i: number): Px[] => [
  ...paint(
    [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    "O"
  ),
  ...paint(
    i % 4 < 2
      ? [
          [0, 4],
          [0, 5],
          [4, 0],
          [5, 0],
        ]
      : [
          [1, 3],
          [1, 4],
          [2, 2],
          [3, 1],
          [4, 1],
        ],
    "t"
  ),
];

// happiness: a little rainbow, drawn band by band, and sparkles
const RAINBOW = [".rrr", "rOOO", "rOww", "rOw."];
const RAINBOW_BANDS = ["r", "O", "w"];

const rainbow = (bands: number) =>
  stamp(RAINBOW, 0, 0).filter((px) =>
    RAINBOW_BANDS.slice(0, bands).includes(px[2])
  );

const SPARK = [".O.", "O.O", ".O."];

/** One sparkle after another down the left: a dot, a star, a dot, gone */
const sparkle = (i: number): Px[] => {
  const y = at([6, 12, 9, 6], Math.floor(i / 4));

  return at(
    [
      paint([[y + 1, 1]], "O"),
      stamp(SPARK, 0, y),
      stamp(SPARK, 0, y),
      paint([[y + 1, 1]], "O"),
    ],
    i
  );
};

// love: hearts that grow as they float up the left
const MINI_HEART = ["r.r", "rrr", ".r."];
const TINY_HEART = ["r.r", ".r."];

const floatingHeart = (i: number): Px[] => {
  const y = 14 - i;

  if (i < 2) {
    return paint([[y, 1]], "r");
  }

  return stamp(i < 4 ? TINY_HEART : MINI_HEART, 0, y);
};

// heartbreak: a heart that beats, cracks, and falls to the floor in halves
const HEART_LEFT = ["rr.", "rrr", ".r.", "..r"];
const HEART_RIGHT = ["rr", "rr", "r."];
const FALL = [0, 0, 1, 3, 6, 9, 13, 13] as const;

const beatingHeart = (i: number): Px[] => {
  const isSmall = i === 1 || i === 4;

  return [
    ...(isSmall ? stamp(MINI_HEART, 1, 0) : stamp(HEART, 0, 0)),
    ...(i >= 6 ? paint([[1, 2]], "k") : []),
    ...(i >= 7 ? paint([[2, 2]], "k") : []),
  ];
};

// anger: a storm cloud, and lightning on every stamp of the foot
const CLOUD = [".kkk.", "kkkkk"];

const bolt: Px[] = [
  ...paint(
    [
      [2, 1],
      [3, 1],
      [4, 2],
      [5, 2],
      [6, 1],
      [7, 1],
      [8, 0],
      [9, 0],
      [10, 1],
      [11, 1],
      [12, 2],
      [13, 2],
      [14, 1],
      [15, 1],
    ],
    "O"
  ),
  ...paint(
    [
      [16, 0],
      [16, 2],
    ],
    "r"
  ),
  [16, 1, "O"],
];

/** The bolt on its way down, on the floor, and the sparks it leaves */
const lightning = (i: number): Px[] => {
  const beat = i % 8;

  if (beat === 4) {
    return bolt.filter(([y]) => y < 9);
  }

  if (beat === 5 || beat === 6) {
    return bolt;
  }

  return beat === 7 ? bolt.filter(([y]) => y > 14) : [];
};

// rage: a fire along the floor behind Tokkae, and one tall flame beside it
const FIRE = [3, 5, 2, 4, 6, 3, 5, 2] as const;

const fire = (i: number): Px[] =>
  Array.from({ length: 13 }, (_, x) => {
    const isBeside = x < 3;
    const height = at(FIRE, x * 3 + i * 5) + (isBeside ? 4 - x : 0);

    return Array.from({ length: height }, (__, up): Px => {
      const isCore = up < height / 2 - (x % 2);

      return [16 - up, x, isCore ? "O" : "r"];
    });
  }).flat();

/** Embers flying up on the left */
const embers = (i: number): Px[] => [
  [10 - (i % 8), i % 4 < 2 ? 0 : 1, "r"],
  [10 - ((i + 4) % 8), i % 4 < 2 ? 2 : 1, "O"],
];

// depression: two clouds that never leave, and their rain
const RAIN = [
  [0, 0],
  [2, 6],
  [5, 3],
  [8, 9],
  [11, 1],
  [12, 7],
] as const;

const rain = (i: number): Px[] =>
  RAIN.flatMap(([x, late]): Px[] => {
    const y = 2 + ((i + late) % 8) * 2;

    return [
      [y, x, "w"],
      [y + 1, x, "w"],
    ];
  });

const clouds = (i: number): Px[] => {
  const x = at([0, 1, 2, 1], Math.floor(i / 4));

  return [...stamp(CLOUD, x, 0), ...stamp(CLOUD, x + 5, 0)];
};

// sadness: tears that spray to the left and make a puddle on the floor
const leftTears = [tearsA, tearsB, tearsC, tearsB].map((tears) =>
  tears.filter(([, x]) => x < 3)
);

const puddle = (i: number): Px[] => {
  const wide = Math.min(1 + Math.floor(i / 2), 5, SONG_FRAMES - i);

  return box(15, 7 - wide, wide * 2, 1, "w");
};

// peaceful: flowers drifting down, blush petals round a gold centre, so they
// show on the cover
const FLOWER = [".p.", "pOp", ".p."];

const falling = (i: number) =>
  stamp(FLOWER, at([0, 0, -1, -1], Math.floor(i / 2)), (i % 16) - 2);

const ANIM_SPECS = {
  alert: [{ extra: bang }, { dy: -1, extra: bang }],
  alertRun: [{ extra: bang }, { edits: stepping, extra: bang }],
  angry: [
    { edits: fuming, extra: angerMark },
    { dy: -1, edits: fuming, extra: angerMark },
  ],
  angryRun: [
    { edits: fuming, extra: angerMark },
    { edits: [...fuming, ...stepping], extra: angerMark },
  ],
  bug: [
    { extra: bug(5, 17) },
    { extra: bug(6, 17) },
    { extra: bug(5, 16) },
    { extra: bug(6, 16) },
    { extra: bug(7, 16) },
    { edits: tongue(5), extra: bug(7, 16) },
    { edits: tongue(2) },
    { edits: blink },
    { edits: blink },
    {},
    {},
    {},
    {},
  ],
  cry: [
    { edits: sobbing, extra: tearsA },
    { edits: sobbing, extra: tearsB },
    { edits: sobbing, extra: tearsC },
    { edits: sobbing, extra: tearsB },
  ],
  hop: [{}, {}, { dy: -1 }, { dy: -2 }, { dy: -2 }, { dy: -1 }, {}, {}],
  idle: [...rep({}, 14), { edits: blink }, ...rep({}, 6), { edits: blink }],
  love: [
    { extra: heart(13, 5) },
    { extra: heart(13, 4) },
    { dy: -1, edits: blink, extra: heart(13, 3) },
    { dy: -1, edits: blink, extra: heart(13, 2) },
    { edits: blink, extra: heart(13, 1) },
    { extra: heart(13, 0) },
    {},
    {},
  ],
  nap: [
    ...rep({ extra: [...z([[5, 6]]), ...bubble(13, 7, 1)], sprite: LIE }, 3),
    ...rep({ extra: [...z([[4, 7]]), ...bubble(13, 7, 2)], sprite: LIE }, 3),
    ...rep(
      {
        extra: [
          ...z([
            [3, 8],
            [5, 6],
          ]),
          ...bubble(12, 7, 3),
        ],
        sprite: LIE,
      },
      3
    ),
    ...rep(
      {
        extra: z([
          [2, 9],
          [4, 7],
        ]),
        sprite: LIE,
      },
      3
    ),
  ],
  sing: song({
    body: (i) => [
      isLongNote(i) ? [...shut, ...armUp] : [],
      swaying(i),
      isLongNote(i) ? [] : tapping(i),
    ],
    head: (i) => [0, isLongNote(i) ? -1 : at([0, 0, 1, 1], i)],
    notes: ["w", "r"],
  }),
  singAnger: song({
    // A foot up, and down it comes with the thunder
    body: (i) => [fuming, i % 8 === 3 || i % 8 === 4 ? footUp : []],
    head: (i) =>
      at(
        [
          [0, 0],
          [0, 0],
          [0, 0],
          [0, -1],
          [0, -1],
          [0, 1],
          [1, 1],
          [-1, 0],
        ],
        i
      ),
    notes: ["r", "r"],
    props: (i) => [
      ...stamp(CLOUD, i % 8 >= 5 && i % 2 ? 1 : 0, 0),
      ...lightning(i),
    ],
  }),
  singDepression: song({
    back: rain,
    body: () => [shut, tailSwung],
    // One long sigh
    head: (i) => [0, i >= 6 && i <= 9 ? 0 : 1],
    notes: ["k", "k"],
    props: clouds,
    sinking: true,
  }),
  singHappiness: song({
    body: (i) => [
      i >= 6 ? smiling : [],
      swaying(i),
      i % 8 >= 4 ? armUp : [],
      tapping(i),
    ],
    head: (i) => [at([0, 1, 1, 0, 0, -1, -1, 0], i), 0],
    notes: ["O", "w"],
    props: (i) => [
      ...rainbow(Math.min(1 + Math.floor(i / 2), 3)),
      ...sparkle(i),
    ],
  }),
  singHeartbreak: song({
    // The right half falls behind Tokkae
    back: (i) => (i < 8 ? [] : stamp(HEART_RIGHT, 3, at(FALL, i - 8))),
    body: (i) => [i < 8 ? [] : sobbing, i < 8 ? swaying(i) : tailSwung],
    head: (i) => [0, i >= 8 && i % 4 < 3 ? 1 : 0],
    notes: ["w", "w"],
    props: (i) =>
      i < 8 ? beatingHeart(i) : stamp(HEART_LEFT, 0, at(FALL, i - 8)),
  }),
  singJoy: song({
    back: sun,
    body: (i) => [smiling, at(JUMP, i) < 0 ? armUp : [], swaying(i, 1)],
    // Squashed as it lands, and before it leaves
    head: (i) => [0, i % 8 === 0 || i % 8 === 6 ? 1 : 0],
    hop: (i) => at(JUMP, i),
    notes: ["t", "r"],
  }),
  singLove: song({
    body: (i) => [i % 8 < 5 ? shut : [], handOnHeart, swaying(i)],
    head: (i) => [at([0, 0, 1, 1, 0, 0, -1, -1], i), 0],
    notes: ["r", "r"],
    props: (i) => [...floatingHeart(i), ...floatingHeart((i + 8) % 16)],
  }),
  singPeaceful: song({
    body: (i) => [i < 2 ? [] : shut, swaying(i, 4)],
    head: (i) => [at([0, 1, 0, -1], Math.floor(i / 4)), 0],
    notes: ["w", "d"],
    props: (i) => [...falling(i), ...falling(i + 8)],
  }),
  singRage: song({
    back: fire,
    body: (i) => [fuming, i % 4 < 2 ? armUp : [], at([[], tailSwung], i)],
    head: (i) => [at([-1, 1], i), 0],
    hop: (i) => at([0, 0, 0, -1], i),
    notes: ["r", "O"],
    props: embers,
  }),
  singSadness: song({
    back: puddle,
    body: (i) => [
      sobbing,
      // The tears run on down its cheeks
      i % 2
        ? paint(
            [
              [5, 3],
              [5, 7],
            ],
            "w"
          )
        : [],
      swaying(i, 4),
    ],
    // Sniff, sniff, and a sob
    head: (i) => [0, at([1, 1, 0, 1, 0, -1, -1, 0], i)],
    notes: ["w", "w"],
    props: (i) => at([[], ...leftTears], i),
  }),
  sleepy: [
    { edits: shut, extra: z([[2, 13]]) },
    { edits: shut, extra: z([[1, 14]]) },
  ],
  type: [
    { dx: -1, extra: screen([[7, 14]]), sprite: SIDE, under: keys },
    {
      dx: -1,
      extra: screen([
        [7, 14],
        [7, 15],
      ]),
      sprite: SIDE_B,
      under: keys,
    },
    {
      dx: -1,
      extra: screen([
        [7, 14],
        [7, 15],
        [9, 14],
      ]),
      sprite: SIDE,
      under: keys,
    },
    {
      dx: -1,
      extra: screen([
        [7, 14],
        [7, 15],
        [9, 14],
        [9, 15],
      ]),
      sprite: SIDE_B,
      under: keys,
    },
  ],
  wag: [{}, {}, { edits: tailSwung }, { edits: tailSwung }],
  walk: [{}, { edits: stepping }],
  wave: [{ edits: raisedArm }, { edits: raisedArm }, {}, {}],
} satisfies Record<string, FrameSpec[]>;

export type Anim = keyof typeof ANIM_SPECS;

const inFrame = (y: number, x: number) =>
  y >= 0 && y < GRID_H && x >= 0 && x < GRID_W;

/** The standing sprite's rows down to its chin */
const HEAD_ROWS = 6;

/** One frame as GRID_H rows of GRID_W colour keys ('.' is empty) */
const compose = (f: FrameSpec) => {
  const sprite = f.sprite ?? STAND;
  const body = sprite.map((row) => [...row]);

  for (const [r, c, ch] of f.edits ?? []) {
    const row = body[r];

    if (row) {
      row[c] = ch;
    }
  }

  const grid = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => ".")
  );

  const put = ([y, x, ch]: Px) => {
    const row = grid[y];

    if (row && inFrame(y, x)) {
      row[x] = ch;
    }
  };

  const dx = 2 + (f.dx ?? 0);
  const dy = (f.sprite ? GRID_H - sprite.length - 1 : 2) + (f.dy ?? 0);

  for (const px of f.under ?? []) {
    put(px);
  }

  const drawRow = (r: number, x: number, y: number) => {
    for (const [c, ch] of (body[r] ?? []).entries()) {
      if (ch !== ".") {
        put([r + dy + y, c + dx + x, ch]);
      }
    }
  };

  const headX = f.head?.x ?? 0;
  const headY = f.head?.y ?? 0;
  const rows = [...body.keys()];

  // A head that is up shows a neck, and one that is down sinks in the collar
  if (headY < 0) {
    drawRow(HEAD_ROWS - 1, 0, 0);
  }

  for (const r of rows.slice(0, HEAD_ROWS)) {
    drawRow(r, headX, headY);
  }

  for (const r of rows.slice(HEAD_ROWS)) {
    drawRow(r, 0, 0);
  }

  for (const px of f.extra ?? []) {
    put(px);
  }

  return grid.map((row) => row.join(""));
};

/** Every distinct frame, drawn once; animations point into this list */
export const FRAMES: string[][] = [];
const frameIds = new Map<string, number>();

const idOf = (rows: string[]) => {
  const key = rows.join("/");
  const known = frameIds.get(key);

  if (known !== undefined) {
    return known;
  }

  FRAMES.push(rows);
  frameIds.set(key, FRAMES.length - 1);

  return FRAMES.length - 1;
};

const animIds = (specs: readonly FrameSpec[]) =>
  specs.map((f) => idOf(compose(f)));

/** Each animation as a list of indexes into FRAMES */
export const ANIMS: Record<Anim, number[]> = {
  alert: animIds(ANIM_SPECS.alert),
  alertRun: animIds(ANIM_SPECS.alertRun),
  angry: animIds(ANIM_SPECS.angry),
  angryRun: animIds(ANIM_SPECS.angryRun),
  bug: animIds(ANIM_SPECS.bug),
  cry: animIds(ANIM_SPECS.cry),
  hop: animIds(ANIM_SPECS.hop),
  idle: animIds(ANIM_SPECS.idle),
  love: animIds(ANIM_SPECS.love),
  nap: animIds(ANIM_SPECS.nap),
  sing: animIds(ANIM_SPECS.sing),
  singAnger: animIds(ANIM_SPECS.singAnger),
  singDepression: animIds(ANIM_SPECS.singDepression),
  singHappiness: animIds(ANIM_SPECS.singHappiness),
  singHeartbreak: animIds(ANIM_SPECS.singHeartbreak),
  singJoy: animIds(ANIM_SPECS.singJoy),
  singLove: animIds(ANIM_SPECS.singLove),
  singPeaceful: animIds(ANIM_SPECS.singPeaceful),
  singRage: animIds(ANIM_SPECS.singRage),
  singSadness: animIds(ANIM_SPECS.singSadness),
  sleepy: animIds(ANIM_SPECS.sleepy),
  type: animIds(ANIM_SPECS.type),
  wag: animIds(ANIM_SPECS.wag),
  walk: animIds(ANIM_SPECS.walk),
  wave: animIds(ANIM_SPECS.wave),
};

/**
 * Tokkae's songs for the music window while Spotify is quiet, in the order
 * previous and next step through them, each with how it sings, in English
 * and in French, and the colour of its cover.
 */
export const SONGS = [
  { anim: "sing", cover: "#f7f8de", mood: { en: "for you", fr: "pour vous" } },
  {
    anim: "singJoy",
    cover: "#fdf3c4",
    mood: { en: "with joy", fr: "avec joie" },
  },
  {
    anim: "singHappiness",
    cover: "#e0f1f2",
    mood: { en: "happily", fr: "joyeusement" },
  },
  {
    anim: "singLove",
    cover: "#fbe3e0",
    mood: { en: "with love", fr: "avec amour" },
  },
  {
    anim: "singHeartbreak",
    cover: "#ece4ea",
    mood: { en: "heartbroken", fr: "le cœur brisé" },
  },
  {
    anim: "singAnger",
    cover: "#ddd9d3",
    mood: { en: "angrily", fr: "en colère" },
  },
  {
    anim: "singRage",
    cover: "#f7d3c0",
    mood: { en: "in a rage", fr: "avec rage" },
  },
  {
    anim: "singDepression",
    cover: "#c9d1d6",
    mood: { en: "under dark clouds", fr: "sous les nuages noirs" },
  },
  {
    anim: "singSadness",
    cover: "#dbe6ef",
    mood: { en: "through tears", fr: "en pleurant" },
  },
  {
    anim: "singPeaceful",
    cover: "#e4f0d6",
    mood: { en: "peacefully", fr: "paisiblement" },
  },
] as const satisfies readonly {
  anim: Anim;
  /** The cover behind it */
  cover: string;
  mood: Record<Language, string>;
}[];

const isPaletteKey = (ch: string): ch is keyof typeof PALETTE =>
  Object.hasOwn(PALETTE, ch);

export interface PixelRun {
  color: string;
  w: number;
  x: number;
  y: number;
}

/** A frame as horizontal runs of one colour, ready to draw as SVG rects */
export const runsOf = (rows: readonly string[]) => {
  const runs: PixelRun[] = [];

  for (const [y, row] of rows.entries()) {
    let x = 0;

    while (x < row.length) {
      const ch = row.charAt(x);
      let end = x;

      while (row.charAt(end + 1) === ch) {
        end += 1;
      }

      if (isPaletteKey(ch)) {
        runs.push({ color: PALETTE[ch], w: end - x + 1, x, y });
      }

      x = end + 1;
    }
  }

  return runs;
};

/**
 * A frame as one path for each colour: a few dozen for a song, where a rect
 * for every run would be over a thousand.
 */
export const pathsOf = (rows: readonly string[]) => {
  const paths = new Map<string, string>();

  for (const { color, w, x, y } of runsOf(rows)) {
    paths.set(color, `${paths.get(color) ?? ""}M${x} ${y}h${w}v1h-${w}z`);
  }

  return [...paths].map(([color, d]) => ({ color, d }));
};
