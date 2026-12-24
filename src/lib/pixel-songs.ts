import type { MoodId } from "./moods";
import {
  blink,
  fuming,
  HEART,
  paint,
  shut,
  sobbing,
  stamp,
  STAND,
  stepping,
} from "./tokkae";
import type { Px } from "./tokkae";

/**
 * Tokkae's songs in pixels, one a mood, for browsers that can't draw her in
 * 3D. Each is a wide scene with a small story that ends where it began, worked
 * out from the frame's number alone.
 */

export const SCENE_W = 30;
export const SCENE_H = 18;

/** The frames in a story */
export const STORY = 32;

// Where she stands, and the row her feet are on
const AT_X = 8;
const AT_Y = 4;
const FLOOR = 16;

interface Scene {
  /** Pixels changed on her, in her own coordinates */
  edits: readonly Px[];
  /** How far she is off the ground */
  hop?: number;
  /** In front of her */
  over: readonly Px[];
  /** Behind her */
  under: readonly Px[];
}

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/** From 0 up to 1 between two frames, and 0 and 1 outside them */
const rise = (i: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (i - from) / (to - from)));

/** Up at the first pair of frames, back down at the second */
const between = (
  i: number,
  [upFrom, upTo]: readonly [number, number],
  [downFrom, downTo]: readonly [number, number]
) => rise(i, upFrom, upTo) - rise(i, downFrom, downTo);

/** The same shape in another colour */
const tint = (px: readonly Px[], from: string, to: string) =>
  px.map(([y, x, ch]): Px => [y, x, ch === from ? to : ch]);

// ---------- what every song has ----------

const PAD: readonly Px[] = stamp(
  ["..dddddddddddddddd..", ".dddddddddddddddddd."],
  5,
  FLOOR
);

const MIC = ["xx.", "Wx.", ".kk", "..k", "..k", "..k", "..k", "..k", "kkkkk"];

const mic: readonly Px[] = stamp(MIC, 18, 8);

const holding: readonly Px[] = [
  [7, 9, "g"],
  [7, 10, "g"],
  [7, 11, "d"],
];

// Her free arm in the air, the other on the mic
const leftArmUp: readonly Px[] = [
  [7, 1, "."],
  [7, 2, "."],
  [6, 2, "g"],
  [5, 1, "d"],
];

const NOTE = [".kk", ".k.", ".k.", "kk."];

/** Two notes floating up from the mic, one after the other */
const notes = (i: number, colors: readonly [string, string]) =>
  colors.flatMap((color, n) => {
    const step = wrap(i + n * 8, 16);

    return step < 11
      ? tint(stamp(NOTE, 22 + (step % 4 < 2 ? 0 : 1), 6 - step), "k", color)
      : [];
  });

// ---------- angry: fire, then a thunderstorm, then fire ----------

const TONGUES = [
  { size: 8, x: 2 },
  { size: 11, x: 6 },
  { size: 9, x: 10 },
  { size: 9, x: 19 },
  { size: 11, x: 23 },
  { size: 8, x: 27 },
] as const;

const tongue = (x: number, height: number, half: number, color: string) => {
  const out: Px[] = [];

  for (let up = 0; up < height; up += 1) {
    const reach = Math.round(half * (1 - up / height));

    for (let dx = -reach; dx <= reach; dx += 1) {
      out.push([FLOOR - up, x + dx, color]);
    }
  }

  return out;
};

const fire = (i: number, strength: number) =>
  TONGUES.flatMap(({ size, x }, n) => {
    const height = Math.round(strength * (size + ((i + n * 3) % 4) - 1));

    return [
      ...tongue(x, height, 2.4, "r"),
      ...tongue(x, Math.round(height * 0.55), 1.4, "O"),
    ];
  });

const CLOUD = ["..kkkk..", ".kkkkkkk", "kkkkkkkk"];

const BOLT = ["..OO", ".OO.", "OO..", "OOOO", "..OO", ".OO.", ".O..", "O..."];

const bolt = (x: number) => [
  ...stamp(BOLT, x, 3),
  ...stamp([".O.", "WOW"], x - 1, 11),
];

/** Two frames of lightning, from each of these frames */
const strikes = (i: number, at: readonly (readonly [number, number])[]) =>
  at.flatMap(([frame, x]) => (i === frame || i === frame + 1 ? bolt(x) : []));

const angry = (i: number): Scene => {
  const storm = between(i, [11, 16], [26, 31]);
  const slide = Math.round((1 - storm) * 9);

  return {
    edits: [...fuming, ...holding, ...(i % 4 < 2 ? stepping : [])],
    over: [],
    under: [
      ...fire(i, Math.max(0.3, 1 - storm)),
      ...strikes(i, [
        [17, 3],
        [20, 24],
        [24, 4],
      ]),
      ...stamp(CLOUD, -slide, 0),
      ...stamp(CLOUD, SCENE_W - 8 + slide, 0),
    ],
  };
};

// ---------- sad: crying, then a thunderstorm, then crying ----------

const DROPS = Array.from({ length: 34 }, (_, n) => ({
  heavy: n % 2 === 1,
  x: (n * 11) % SCENE_W,
  y: (n * 13) % STORY,
}));

const rain = (i: number, isHeavy: boolean) =>
  DROPS.filter(({ heavy }) => isHeavy || !heavy).flatMap(({ x, y }) => {
    const top = wrap(y + i * 2, STORY);

    return paint(
      [
        [top, x],
        [top + 1, x],
      ],
      "w"
    );
  });

/** Black smoke over her head, as far to each side as it has spread */
const smoke = (i: number, spread: number) => {
  const reach = 5 + Math.round(spread * 9);
  const out: Px[] = [];

  for (let dx = -reach; dx <= reach; dx += 1) {
    const edge = Math.abs(dx) === reach ? 1 : 0;
    const puff = wrap(dx + Math.floor(i / 4), 5) < 3 ? 0 : 1;

    for (let y = Math.max(edge, puff); y <= 2 + (1 - puff) - edge; y += 1) {
      out.push([y, 13 + dx, "k"]);
    }
  }

  return out;
};

const TEARS = [
  [
    [9, 8],
    [9, 18],
  ],
  [
    [9, 7],
    [9, 19],
    [10, 8],
  ],
  [
    [10, 6],
    [12, 6],
    [11, 7],
  ],
  [
    [12, 5],
    [14, 5],
    [10, 7],
  ],
] as const;

const sad = (i: number): Scene => {
  const storm = between(i, [9, 14], [26, 31]);

  return {
    edits: [...sobbing, ...holding],
    over: [...paint(TEARS[i % 4] ?? [], "w"), ...smoke(i, storm)],
    under: [
      ...rain(i, storm > 0.4),
      ...strikes(i, [
        [15, 3],
        [19, 24],
        [23, 2],
      ]),
    ],
  };
};

// ---------- happy: a rainbow, then butterflies, then the rainbow ----------

const BANDS = ["r", "r", "O", "O", "d", "w"];

/** The rainbow from one end of its arc to the other, 0 to 1 */
const rainbow = (from: number, to: number) => {
  const out: Px[] = [];

  for (let y = 0; y <= FLOOR; y += 1) {
    for (let x = 0; x < SCENE_W; x += 1) {
      const dx = (x - 14) * 1.14;
      const dy = FLOOR + 0.5 - y;
      const color = BANDS[Math.floor(16.6 - Math.hypot(dx, dy))];
      const along = 1 - Math.atan2(dy, dx) / Math.PI;

      if (color && along >= from && along < to) {
        out.push([y, x, color]);
      }
    }
  }

  return out;
};

const WINGS = [
  ["a.k.a", "aakaa", ".aka.", "a.k.a"],
  [".ak.a", ".aka.", ".aka.", ".ak.a"],
];

const BUTTERFLIES = [
  { color: "r", from: -6, x: 2, y: 3 },
  { color: "w", from: SCENE_W, x: 24, y: 2 },
  { color: "O", from: -6, x: 1, y: 11 },
  { color: "W", from: SCENE_W, x: 24, y: 10 },
] as const;

const butterflies = (i: number) =>
  BUTTERFLIES.flatMap(({ color, from, x, y }, n) => {
    const here = between(i, [9 + n, 14 + n], [24 + n, 28 + n]);

    if (here <= 0) {
      return [];
    }

    const flutter = Math.round(Math.sin((i + n * 3) * 0.8) * 1.4);
    const wings = WINGS[(i + n) % 2] ?? [];

    return tint(
      stamp(wings, Math.round(from + (x - from) * here), y + flutter),
      "a",
      color
    );
  });

const happy = (i: number): Scene => {
  const isBack = i >= 26;

  return {
    edits: [...shut, ...holding, ...(i % 8 < 4 ? leftArmUp : [])],
    hop: i % 8 === 2 || i % 8 === 3 ? 1 : 0,
    over: butterflies(i),
    under: isBack
      ? rainbow(0, rise(i, 25, 31) * 1.01)
      : rainbow(rise(i, 6, 12) * 1.01, 1.01),
  };
};

// ---------- in love: hearts, then balloons, then red birds ----------

const MINI_HEART = ["r.r", "rrr", ".r."];

// Timed to be low, or gone, while the birds cross the top
const HEARTS = [
  { big: true, x: 1, y: 17 },
  { big: false, x: 6, y: 11 },
  { big: false, x: 2, y: 7 },
  { big: true, x: 24, y: 14 },
  { big: false, x: 26, y: 8 },
] as const;

const hearts = (i: number) =>
  HEARTS.flatMap(({ big, x, y }) =>
    stamp(
      big ? HEART : MINI_HEART,
      x + (wrap(i + y, 8) < 4 ? 0 : 1),
      wrap(y - i, STORY) - 5
    )
  );

const BALLOON = [".aaa.", "aWaaa", "aaaaa", ".aaa.", "..a..", "..k..", ".k..."];

const BALLOONS = [
  { color: "p", start: 2, x: 21 },
  { color: "r", start: 4, x: 5 },
  { color: "p", start: 6, x: 0 },
] as const;

const balloons = (i: number) =>
  BALLOONS.flatMap(({ color, start, x }) =>
    tint(stamp(BALLOON, x, SCENE_H - Math.max(0, i - start) * 2), "a", color)
  );

const BIRDS = [
  ["r..rr...", "rr.rrr..", ".rrrrkrO", "..rrrrr."],
  ["........", "r...rrr.", ".rrrrkrO", "..rrrrr.", "...rr..."],
];

const FLOCK = [
  { start: 14, y: 0 },
  { start: 18, y: 1 },
  { start: 21, y: 0 },
] as const;

const birds = (i: number) =>
  FLOCK.flatMap(({ start, y }, n) =>
    stamp(BIRDS[(i + n) % 2] ?? [], (i - start) * 3 - 8, y)
  );

const love = (i: number): Scene => ({
  edits: [...(i % 16 < 12 ? shut : []), ...holding],
  hop: i % 8 === 4 || i % 8 === 5 ? 1 : 0,
  over: [],
  under: [...hearts(i), ...balloons(i), ...birds(i)],
});

// ---------- for you: her song, and nothing else ----------

const plain = (i: number): Scene => ({
  edits: [
    ...holding,
    ...(i % 16 >= 8 && i % 16 <= 12 ? shut : []),
    ...(i === 3 ? blink : []),
  ],
  hop: i % 8 === 4 || i % 8 === 5 ? 1 : 0,
  over: [],
  under: [],
});

const STORIES: Record<MoodId, (i: number) => Scene> = {
  angry,
  default: plain,
  happy,
  love,
  sad,
};

const NOTES: Record<MoodId, readonly [string, string]> = {
  angry: ["r", "k"],
  default: ["w", "r"],
  happy: ["w", "r"],
  love: ["r", "p"],
  sad: ["w", "k"],
};

/** A mood's frame, any number of them on, as rows of colour keys */
export const songFrame = (mood: MoodId, frame: number) => {
  const i = wrap(frame, STORY);
  const { edits, hop = 0, over, under } = STORIES[mood](i);

  const grid = Array.from({ length: SCENE_H }, () =>
    Array.from({ length: SCENE_W }, () => ".")
  );

  const put = (pixels: readonly Px[]) => {
    for (const [y, x, ch] of pixels) {
      const row = grid[y];

      if (row && x >= 0 && x < SCENE_W) {
        row[x] = ch;
      }
    }
  };

  const her = STAND.map((row) => [...row]);

  for (const [y, x, ch] of edits) {
    const row = her[y];

    if (row) {
      row[x] = ch;
    }
  }

  put(under);
  put(PAD);
  put(
    stamp(
      her.map((row) => row.join("")),
      AT_X,
      AT_Y - hop
    )
  );
  put(mic);
  put(notes(i, NOTES[mood]));
  put(over);

  return grid.map((row) => row.join(""));
};
