import { PIGEONS } from "@/lib/pigeons";

import { contextOf } from "./art";
import { pick, SCENE, TAU } from "./math";
import { advanceFlock, isNear, QUAY } from "./roosts";
import type { View } from "./sky";
import { LAMP_STRIP } from "./world";
import type { Context, World } from "./world";

/** How each passing flock flies, as places behind the leader */
const FORMATIONS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 0],
    [45, 19],
  ],
  [[0, 0]],
  [
    [0, 0],
    [48, -20],
    [91, -37],
    [46, 27],
  ],
  [
    [0, 0],
    [39, -26],
    [50, 19],
  ],
  [
    [0, 0],
    [43, -23],
    [88, 0],
    [133, 17],
  ],
  [
    [0, 0],
    [45, 12],
    [95, -4],
  ],
];

/** One flock crosses in so many seconds */
const PASS = 19;

const WINGBEAT = [0, 1, 2, 1] as const;

/** The pigeons on their spots, and the clock of the flocks passing over. */
export const advanceBirds = ({ closed, flock, step, time }: World) => {
  // Those passing over start a new pass after they sheltered
  if (flock.scared && !closed) {
    flock.time = PASS * Math.ceil(flock.time / PASS);
  }

  advanceFlock(flock, { closed, step, time });

  if (!closed) {
    flock.time += step;
  }
};

export const drawFlyingFlock = (c: Context, { birds, city, flock }: World) => {
  const { time } = flock;
  const pass = Math.floor(time / PASS);
  const direction = pass % 2 ? -1 : 1;
  const across = ((time % PASS) / PASS) * 1960 - 130;
  const x = direction < 0 ? SCENE.width - across : across;
  const y = 255 + 85 * Math.sin(pass * 3.7) + 42 * Math.cos(time * 0.32);

  for (const [i, [dx, dy]] of pick(FORMATIONS, pass).entries()) {
    const family = (pass + i + (city === "paris" ? 0 : 1)) % 3;
    const cycle = (time * 2.7 + i * 0.23) % 3;
    const wing = cycle > 2 ? 1 : pick(WINGBEAT, cycle * 4);
    const size = 30 + ((i * 5 + pass * 7) % 12);
    c.save();
    c.translate(x - direction * dx, y + dy + Math.sin(time * 2 + i) * 4);
    c.scale(direction, 1);
    c.drawImage(
      pick(birds.flight, 3 * family + wing),
      -size / 2,
      -size / 2,
      size,
      size
    );
    c.restore();
  }
};

/** Where a pigeon sits: its feet, its height, and the way it looks */
export interface Perch {
  faces: -1 | 1;
  height: number;
  x: number;
  y: number;
}

/** One for each roost, or none where there is no room */
export type Perches = readonly (Perch | null)[];

/** One stirs for a moment now and then, so they don't look painted on */
const STIR = 0.34;

const hopAt = (time: number, slot: number) => {
  const beat = (time + slot * 3.7) % 9;

  return beat < STIR ? Math.sin((beat / STIR) * Math.PI) : 0;
};

const drawEscape = (
  c: Context,
  { birds, closed, flock, time }: World,
  { bird, perch, slot }: { bird: number; perch: Perch; slot: number }
) => {
  const { height, x, y } = perch;
  const roost = pick(flock.roosts, slot);
  const { away } = roost;
  const off = closed || roost.leaving;
  const side = x < SCENE.width / 2 ? -1 : 1;
  const near = isNear(slot);
  const wing = pick(WINGBEAT, time * 17 + slot);
  const size = height * (near ? 1.52 : 2.1) * (1 - 0.42 * away);
  const distance = (side < 0 ? x : SCENE.width - x) + height + 28;

  const rise =
    (near ? 125 : 72 + slot * 8) * Math.sin(away * 1.72) +
    Math.sin(away * 11 + slot) * 8 * away;

  c.save();
  c.translate(x + side * distance * away, y - height / 2 - rise);
  c.scale(off ? side : -side, 1);
  c.rotate((off ? -0.32 : 0.26) * (1 - away));
  c.drawImage(
    pick(birds.flight, pick(PIGEONS, bird).flight * 3 + wing),
    -size / 2,
    -size / 2,
    size,
    size
  );
  c.restore();
};

const drawPigeon = (c: Context, world: World, slot: number, perch: Perch) => {
  const { away, bird } = pick(world.flock.roosts, slot);
  const art = bird === null ? undefined : world.birds.perched[bird];

  // Gone, or its picture is still on its way
  if (bird === null || away === 1 || !art) {
    return;
  }

  if (away > 0) {
    drawEscape(c, world, { bird, perch, slot });

    return;
  }

  const { faces, height, x, y } = perch;
  const width = (height * art.width) / art.height;
  const hop = hopAt(world.time, slot) * height * 0.08;
  c.save();
  c.translate(x, y);
  c.scale(faces, 1);
  c.fillStyle = "#18233966";
  c.beginPath();
  c.ellipse(0, 0, width * 0.39, height * 0.065, 0, 0, TAU);
  c.fill();
  c.drawImage(art, -width * 0.32, -height - hop, width, height);
  c.restore();
};

/** Feet among the flowers, not on the tips of the leaves with only water behind */
const FLOWERS = {
  paris: [
    { faces: -1, height: 55, x: 152, y: 876 },
    { faces: 1, height: 50, x: 1520, y: 876 },
  ],
  "phnom-penh": [
    { faces: -1, height: 53, x: 84, y: 886 },
    { faces: 1, height: 51, x: 1566, y: 806 },
  ],
} as const;

/**
 * Where the pigeons of a city sit, by their roost. The two near ones move to
 * `ledge` on a screen too narrow for the flowers, where there may be no room.
 */
export const perchesIn = (
  city: World["city"],
  { left, right }: View,
  ledge: Perches
): Perches => {
  const flowers = FLOWERS[city];

  const inView = flowers.every(
    ({ height, x }) => x - height > left && x + height < right
  );

  return [
    ...QUAY.map((x, i) => ({
      faces: i % 2 ? (1 as const) : (-1 as const),
      height: 8,
      x,
      y: city === "paris" ? 694 : 692,
    })),
    ...(inView ? flowers : ledge),
  ];
};

/** The small ones across the river, or the big ones close to us. */
export const drawPigeons = (
  c: Context,
  world: World,
  perches: Perches,
  where: "far" | "near"
) => {
  for (const [slot, perch] of perches.entries()) {
    if (perch && isNear(slot) === (where === "near")) {
      drawPigeon(c, world, slot, perch);
    }
  }
};

/**
 * The big ones hide the reflections behind them, as boats do: those are drawn
 * last, and would shine through.
 */
export const shadeReflections = (world: World, perches: Perches) => {
  const c = contextOf(world.lamps);
  c.save();
  c.translate(0, -LAMP_STRIP.top);
  c.globalCompositeOperation = "destination-out";
  drawPigeons(c, world, perches, "near");
  c.restore();
};
