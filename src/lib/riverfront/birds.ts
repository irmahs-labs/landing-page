import { clamp, pick, SCENE, TAU } from "./math";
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

/** The pigeons leave when it rains or gets late, and come back after. */
export const advanceBirds = ({ closed, flock, step, time }: World) => {
  if (flock.scared !== closed) {
    if (flock.scared) {
      flock.time = PASS * Math.ceil(flock.time / PASS);
    }

    flock.scared = closed;
    flock.changedAt = time;
  }

  if (!closed) {
    flock.time += step;
  }

  flock.away = flock.away.map((away, i) => {
    const delay = ((i * 5) % 8) * (closed ? 0.065 : 0.18);
    const moved = clamp(time - flock.changedAt - delay, 0, step);
    const flight = (i < 6 ? 3.7 : 1.55) + 0.12 * (i % 3);

    return clamp(away + (moved * (closed ? 1 : -0.78)) / flight);
  });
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

interface Pigeon {
  faces: -1 | 1;
  height: number;
  id: number;
  slot: number;
  x: number;
  y: number;
}

/** Blue, white or brown wings, for each kind of plumage */
const FAMILIES = [2, 0, 2, 1, 0, 2] as const;

const WHITE = 36;

const drawEscape = (
  c: Context,
  world: World,
  { height, slot, x, y }: Pigeon,
  color: number
) => {
  const { birds, flock, time } = world;
  const away = flock.away[slot] ?? 0;
  const side = x < SCENE.width / 2 ? -1 : 1;
  const near = slot >= 6;
  const family = color === WHITE ? 1 : pick(FAMILIES, color / 6);
  const wing = pick(WINGBEAT, time * 17 + slot);
  const size = height * (near ? 1.52 : 2.1) * (1 - 0.42 * away);
  const distance = (side < 0 ? x : SCENE.width - x) + height + 28;

  const rise =
    (near ? 125 : 72 + slot * 8) * Math.sin(away * 1.72) +
    Math.sin(away * 11 + slot) * 8 * away;

  c.save();
  c.translate(x + side * distance * away, y - height / 2 - rise);
  c.scale(flock.scared ? side : -side, 1);
  c.rotate((flock.scared ? -0.32 : 0.26) * (1 - away));
  c.drawImage(
    pick(birds.flight, family * 3 + wing),
    -size / 2,
    -size / 2,
    size,
    size
  );
  c.restore();
};

const drawPigeon = (
  c: Context,
  world: World,
  weekday: number,
  bird: Pigeon
) => {
  const { birds, city, flock } = world;
  const away = flock.away[bird.slot] ?? 0;

  const color =
    (bird.id + weekday * 5 + (city === "paris" ? 0 : 1)) % birds.perched.length;

  if (away === 1) {
    return;
  }

  if (away > 0) {
    drawEscape(c, world, bird, color);

    return;
  }

  const { faces, height, x, y } = bird;
  const art = pick(birds.perched, color);
  const width = (height * art.width) / art.height;
  c.save();
  c.translate(x, y);
  c.scale(faces, 1);
  c.fillStyle = "#18233966";
  c.beginPath();
  c.ellipse(0, 0, width * 0.39, height * 0.065, 0, 0, TAU);
  c.fill();
  c.drawImage(art, -width * 0.32, -height, width, height);
  c.restore();
};

const FAR = [455, 466, 488, 1015, 1032, 1041];

/** The six small pigeons across the river. */
export const drawFarPigeons = (c: Context, world: World, weekday: number) => {
  const paris = world.city === "paris";

  for (const [i, x] of FAR.entries()) {
    drawPigeon(c, world, weekday, {
      faces: i % 2 ? 1 : -1,
      height: 6,
      id: (i + (paris ? 0 : 3)) % world.birds.perched.length,
      slot: i,
      x,
      y: paris ? 694 : 692,
    });
  }
};

/** Feet among the flowers, not on the tips of the leaves with only water behind */
const NEAR = {
  paris: [
    { faces: -1, height: 55, id: 1, slot: 6, x: 152, y: 876 },
    { faces: 1, height: 50, id: 0, slot: 7, x: 1520, y: 876 },
  ],
  "phnom-penh": [
    { faces: -1, height: 53, id: 2, slot: 6, x: 84, y: 886 },
    { faces: 1, height: 51, id: 3, slot: 7, x: 1566, y: 806 },
  ],
} as const;

/** The two big ones on the bushes, close to us. */
export const drawNearPigeons = (c: Context, world: World, weekday: number) => {
  for (const bird of NEAR[world.city]) {
    drawPigeon(c, world, weekday, bird);
  }
};
