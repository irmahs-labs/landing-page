import type { CityId } from "@/lib/cities";

import { canvasOf, contextOf } from "./art";
import type { Art } from "./art";
import { pick, SCENE, TAU, wrap } from "./math";
import { hullAt } from "./river";
import { drawTrail } from "./sky";
import { breeze } from "./trees";
import { LAMP_STRIP } from "./world";
import type { Context, Lane, World } from "./world";

const WIDTHS: Record<CityId, readonly number[]> = {
  paris: [340, 327, 244, 349, 228],
  "phnom-penh": [288, 309, 342, 296, 252],
};

const LANES = [
  { duration: 47, pause: 0, scale: 0.78, y: 784 },
  { duration: 57, pause: 7, scale: 1, y: 856 },
] as const;

/**
 * Sends the next boat once the last one's wake has cleared the far side.
 * While it rains, those on the river sail off and none sets out.
 */
export const advanceLane = (
  lane: Lane,
  { duration, pause }: { duration: number; pause: number },
  { closed, time }: Pick<World, "closed" | "time">
) => {
  if (lane.start !== null && time - lane.start >= duration) {
    lane.boat = (lane.boat + 2) % 5;
    lane.start = null;
  }

  if (lane.start === null) {
    lane.start = closed ? null : time + pause;
  } else if (closed && time < lane.start) {
    lane.start = null;
  }
};

export const advanceBoats = (world: World) => {
  for (const [i, lane] of world.lanes.entries()) {
    advanceLane(lane, pick(LANES, i), world);
  }
};

/** Where a boat's flag is tied, on its 760px picture, and how the mast leans */
interface Mast {
  lean: number;
  x: number;
  y: number;
}

const MASTS: Record<CityId, readonly Mast[]> = {
  paris: [
    { lean: 0.27, x: 41, y: 33 },
    { lean: 0.27, x: 42, y: 8 },
    { lean: 0.27, x: 43, y: 32 },
    { lean: 0.27, x: 44, y: 31 },
    { lean: 0.1, x: 28, y: 0 },
  ],
  "phnom-penh": [
    { lean: 0.035, x: 44, y: 6 },
    { lean: 0.04, x: 38, y: 34 },
    { lean: 0.06, x: 26, y: 31 },
    { lean: 0.06, x: 29, y: 32 },
    { lean: 0.04, x: 33, y: 55 },
  ],
};

const drawMast = (c: Context, { lean, x, y }: Mast, height: number) => {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + lean * height, y + height);
  c.lineWidth = 5;
  c.strokeStyle = "#38201e";
  c.stroke();
  c.lineWidth = 2;
  c.strokeStyle = "#ffc45d";
  c.stroke();
  c.fillStyle = "#ffbd47";
  c.beginPath();
  c.arc(x, y, 4, 0, TAU);
  c.fill();
};

const bare = new WeakMap<Art, Art>();

/** The boat without its painted flag, so a flying one can take its place. */
const withoutFlag = (city: CityId, boat: Art, index: number): Art => {
  const known = bare.get(boat);

  if (known) {
    return known;
  }

  const body = canvasOf(boat.width, boat.height);
  const c = contextOf(body);
  const mast = pick(MASTS[city], index);
  const { x, y } = mast;
  c.drawImage(boat, 0, 0);

  if (index === 4) {
    drawMast(c, mast, city === "paris" ? 104 : 94);
  } else if (city === "phnom-penh") {
    c.clearRect(x + 2, y, 49, 36);
    c.fillStyle = "#46271b";
    c.fillRect(x, y, 3, 36);
  } else {
    c.save();
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(x - 1, y);
    c.lineTo(x + 8, y + 32);
    c.lineTo(x + 8, y + 56);
    c.lineTo(0, y + 56);
    c.clip();
    c.clearRect(0, y, 60, 56);
    c.restore();
  }

  bare.set(boat, body);

  return body;
};

type Band = readonly [from: number, to: number, top: number, foot: number];

/** Each flag as bands of cloth, over its whole width and height */
const FLAGS: Record<CityId, readonly (readonly [Band, string])[]> = {
  paris: [
    [[0, 1, 0, 1], "#fff7ec"],
    [[0, 1 / 3, 0, 1], "#163b99"],
    [[2 / 3, 1, 0, 1], "#e62f3f"],
  ],
  "phnom-penh": [
    [[0, 1, 0, 1], "#153cb4"],
    [[0, 1, 0.25, 0.75], "#df1839"],
    [[0.28, 0.72, 0.6, 0.67], "#ffffff"],
    [[0.335, 0.425, 0.43, 0.62], "#ffffff"],
    [[0.455, 0.545, 0.34, 0.62], "#ffffff"],
    [[0.575, 0.665, 0.43, 0.62], "#ffffff"],
  ],
};

/** The flag, waving from the mast at the origin. */
const drawBoatFlag = (
  c: Context,
  world: World,
  index: number,
  scale: number
) => {
  const { city } = world;
  const { side } = world.air;
  const power = breeze(world);
  const { lean } = pick(MASTS[city], index);
  const width = Math.max(16, 54 * scale);
  const height = width * 0.65;
  const phase = world.windPhase * 4.3 + index * 1.7;

  const pointAt = (u: number, v: number): [number, number] => {
    const wave = phase - 5 * u;

    const lift =
      u * power * 4 * (Math.sin(wave) + 0.25 * Math.sin(phase * 1.64 - 8 * u));

    return [
      lean * v * height +
        side * u * width * (0.96 + 0.028 * power * Math.cos(wave)),
      v * height + lift + u * (city === "paris" ? 3 : 1),
    ];
  };

  const trace = ([from, to, top, foot]: Band) => {
    c.beginPath();

    for (let i = 0; i <= 16; i += 1) {
      c.lineTo(...pointAt(from + ((to - from) * i) / 16, top));
    }

    for (let i = 16; i >= 0; i -= 1) {
      c.lineTo(...pointAt(from + ((to - from) * i) / 16, foot));
    }

    c.closePath();
  };

  for (const [band, color] of FLAGS[city]) {
    trace(band);
    c.fillStyle = color;
    c.fill();
  }

  const folds = c.createLinearGradient(0, 0, side * width, 0);

  for (let i = 0; i <= 8; i += 1) {
    const shade = 0.105 + 0.052 * power * Math.cos(phase - (5 * i) / 8);
    folds.addColorStop(i / 8, `rgba(22, 9, 40, ${shade})`);
  }

  trace([0, 1, 0, 1]);
  c.fillStyle = folds;
  c.fill();
  c.strokeStyle = "#291e38";
  c.lineWidth = 0.85;
  c.stroke();
};

/** A row of deck lights: first, last, height above the water, how many */
type Deck = readonly [
  from: number,
  to: number,
  up: number,
  count: number,
  cool?: true,
];

const DECKS: Record<CityId, readonly (readonly Deck[])[]> = {
  paris: [
    [
      [71, 254, 31, 9],
      [258, 295, 49, 3],
      [331, 331, 19, 1, true],
    ],
    [
      [96, 252, 31, 6],
      [277, 300, 25, 2],
      [325, 325, 18, 1, true],
    ],
    [
      [45, 241, 48, 9],
      [262, 286, 40, 2],
      [327, 327, 35, 1],
    ],
    [
      [71, 188, 51, 6],
      [69, 250, 27, 5],
      [241, 279, 47, 3],
      [325, 325, 27, 1, true],
    ],
    [
      [112, 233, 50, 5, true],
      [298, 298, 31, 1, true],
      [22, 22, 32, 1],
    ],
  ],
  "phnom-penh": [
    [
      [77, 220, 37, 6],
      [314, 314, 26, 1],
    ],
    [
      [51, 275, 52, 9],
      [60, 252, 26, 5],
      [304, 304, 33, 1],
    ],
    [
      [41, 258, 70, 10],
      [34, 254, 37, 8],
      [286, 308, 65, 2],
    ],
    [
      [99, 222, 34, 7, true],
      [251, 276, 43, 3],
      [322, 322, 24, 1, true],
    ],
    [
      [108, 187, 60, 5],
      [62, 62, 28, 1],
      [281, 281, 28, 1],
    ],
  ],
};

interface Hull {
  art: Art;
  height: number;
  index: number;
  tilt: number;
  width: number;
  x: number;
  y: number;
}

const drawDeckLights = (c: Context, world: World, hull: Hull) => {
  const scale = hull.width / 350;

  for (const [from, to, up, count, cool] of pick(
    DECKS[world.city],
    hull.index
  )) {
    const radius = scale * (count > 6 ? 11 : 16);

    for (let i = 0; i < count; i += 1) {
      const x = (from + ((to - from) * i) / Math.max(1, count - 1)) * scale;
      const y = -up * scale;
      const glow = c.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, cool ? "#e1ffff" : "#fffad1");
      glow.addColorStop(0.24, cool ? "#62dffa99" : "#ffb32da8");
      glow.addColorStop(1, cool ? "#56ceff00" : "#ff840000");
      c.globalAlpha = 1;
      c.fillStyle = glow;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      c.fillStyle = cool ? "#edffff" : "#fffbd9";
      c.fillRect(x - 1.6 * scale, y - 1.4 * scale, 3.2 * scale, 3.2 * scale);
      c.save();
      c.translate(x, 2);
      c.rotate(-hull.tilt);
      drawTrail(c, world, {
        core: cool ? "#c5fbff" : "#fff4b8",
        edge: cool ? "#81dfff" : "#ffb03d",
        length: 40 * scale,
        level: 0.78,
        radius: 9 * scale,
        seed: hull.index * 400 + from + i,
        x: 0,
        y: 0,
      });
      c.restore();
    }
  }
};

/** The boat hides the quay's reflections behind it, and adds its own lights. */
const lightHull = (world: World, hull: Hull) => {
  const c = contextOf(world.lamps);
  c.save();
  c.translate(hull.x + hull.width / 2, hull.y - LAMP_STRIP.top);
  c.rotate(hull.tilt);
  c.translate(-hull.width / 2, 0);
  c.globalCompositeOperation = "destination-out";
  c.drawImage(hull.art, 0, -hull.height, hull.width, hull.height);
  c.globalCompositeOperation = "source-over";
  drawDeckLights(c, world, hull);
  c.restore();
};

const drawWake = (
  c: Context,
  { riverPhase, swell, time }: World,
  hull: Hull
) => {
  c.fillStyle = "#fff5d985";

  for (let i = 0; i < 36; i += 1) {
    c.fillRect(
      hull.x + 12 - wrap(time * 44 + i * 13, 110),
      hull.y - 3 + Math.sin(i + riverPhase) * (3 + 5 * swell),
      10,
      1.5 + swell
    );
  }
};

const drawReflection = (
  c: Context,
  { riverPhase, swell }: World,
  hull: Hull
) => {
  const { art } = hull;
  c.globalAlpha = 0.22;

  for (let i = 0; i < 36; i += 2) {
    c.drawImage(
      art,
      0,
      art.height - 4 - i * 3,
      art.width,
      3,
      hull.x + Math.sin(riverPhase * 2 + i) * (2 + 9 * swell),
      hull.y + i,
      hull.width,
      2
    );
  }
};

const drawBoat = (c: Context, world: World, i: number, lane: Lane) => {
  const { duration, scale, y } = pick(LANES, i);

  if (lane.start === null || world.time < lane.start) {
    return;
  }

  const progress = (world.time - lane.start) / duration;
  const art = pick(world.art.boats, lane.boat);
  const width = pick(WIDTHS[world.city], lane.boat) * scale;
  const height = (width * art.height) / art.width;
  const x = progress * (SCENE.width + width + 110) - width;
  const center = x + width / 2;
  const [level, tilt] = hullAt(world, center, y, width);

  const hull: Hull = {
    art,
    height,
    index: lane.boat,
    tilt,
    width,
    x,
    y: level,
  };

  const mast = pick(MASTS[world.city], lane.boat);
  const zoom = width / art.width;
  c.save();
  c.translate(center, level);
  c.rotate(tilt);
  c.translate(-center, -level);
  drawWake(c, world, hull);
  c.drawImage(
    withoutFlag(world.city, art, lane.boat),
    x,
    level - height,
    width,
    height
  );
  c.save();
  c.translate(x + mast.x * zoom, level - height + mast.y * zoom);
  drawBoatFlag(c, world, lane.boat, zoom);
  c.restore();

  if (world.light.lamps) {
    lightHull(world, hull);
  }

  drawReflection(c, world, hull);
  c.restore();
};

export const drawBoats = (c: Context, world: World) => {
  for (const [i, lane] of world.lanes.entries()) {
    drawBoat(c, world, i, lane);
  }
};
