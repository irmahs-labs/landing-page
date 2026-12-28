import type { CityId } from "@/lib/cities";

import { canvasOf, contextOf } from "./art";
import type { Art } from "./art";
import { pick, SCENE, smooth, TAU } from "./math";
import { clipToRiver, SHORE } from "./river";
import { drawTrail } from "./sky";
import { LAMP_STRIP } from "./world";
import type { Context, World } from "./world";

/** Each street lamp: its middle, and how far apart its globes are */
export const LAMPS: Record<
  CityId,
  readonly (readonly [x: number, y: number, spacing: number])[]
> = {
  paris: [
    [102, 616, 0],
    [258, 616, 0],
    [454, 616, 0],
    [585, 616, 0],
    [748, 616, 0],
    [1025, 616, 0],
    [1194, 616, 0],
    [1390, 616, 0],
    [1565, 616, 0],
  ],
  "phnom-penh": [
    [272, 620, 8],
    [469, 616, 7],
    [576, 608, 9],
    [772, 606, 6],
    [864, 613, 8],
    [1127, 604, 10],
    [1342, 605, 10],
    [1457, 625, 6],
  ],
};

export const drawGlow = (
  c: Context,
  x: number,
  y: number,
  radius: number,
  alpha: number
) => {
  const glow = c.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, "#ffec93");
  glow.addColorStop(0.24, "#ffb53799");
  glow.addColorStop(1, "#ff730000");
  c.globalAlpha = alpha;
  c.fillStyle = glow;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

const dot = (c: Context, x: number, y: number, radius: number) => {
  c.beginPath();
  c.arc(x, y, radius, 0, TAU);
  c.fill();
};

/** A lantern's rings and mouldings, from its foot up: height, width, depth */
const MOULDINGS = [
  [74, 14, 4],
  [71, 11, 3],
  [53, 8, 18],
  [50, 10, 3],
  [47, 7, 3],
  [14, 6, 3],
  [9, 9, 3],
  [-10, 17, 3],
  [-12, 13, 2],
  [-14, 8, 2],
  [-17, 3, 3],
] as const;

/** Paris's iron lanterns; Phnom Penh's lamps are in the painting. */
export const drawLanterns = (c: Context) => {
  const iron = "#18282b";
  const edge = "#68705b";

  const box = (
    [x, y, width, height]: readonly [number, number, number, number],
    color: string
  ) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), width, height);
  };

  for (const [x, y] of LAMPS.paris) {
    c.save();
    c.translate(x, y);
    box([-2, 9, 4, 66], iron);
    box([-1, 10, 1, 65], edge);

    for (const [up, width, height] of MOULDINGS) {
      box([-width / 2, up, width, height], iron);
      box([1 - width / 2, up, 1, height], edge);
    }

    for (let i = 0; i < 16; i += 1) {
      const half = 7 - Math.floor(i / 6);
      box([-half, i - 7, half * 2, 1], iron);
      box([1 - half, i - 7, half * 2 - 2, 1], "#e4d7ac");
    }

    box([0, -7, 1, 16], iron);
    c.fillStyle = iron;
    dot(c, 0, -17, 2);
    c.restore();
  }
};

/** The landmarks' own light on the river: x, width, strength */
const LANDMARKS: Record<
  CityId,
  readonly (readonly [x: number, width: number, level: number])[]
> = {
  paris: [
    [997, 68, 1],
    [194, 55, 0.26],
    [718, 50, 0.29],
    [1158, 44, 0.32],
    [1373, 67, 0.28],
    [1578, 60, 0.28],
  ],
  "phnom-penh": [
    [1003, 108, 1],
    [920, 53, 0.54],
    [1075, 51, 0.55],
    [774, 25, 0.32],
    [1303, 25, 0.31],
    [378, 32, 0.38],
    [275, 25, 0.28],
  ],
};

/** Starts the lamp strip afresh: the quay's lights on the water. */
export const reflectQuay = (world: World) => {
  const c = contextOf(world.lamps);
  c.clearRect(0, 0, SCENE.width, LAMP_STRIP.height);
  c.save();
  c.translate(0, -LAMP_STRIP.top);
  clipToRiver(c);
  c.globalCompositeOperation = "screen";

  for (const [x, width, level] of LANDMARKS[world.city]) {
    drawTrail(c, world, {
      core: "#ffe697",
      edge: "#ffa13a",
      length: level === 1 ? 204 : 145 * level + 39,
      level,
      radius: width * 0.84,
      seed: x + 71,
      x,
      y: SHORE,
    });
  }

  for (const [x, , spacing] of LAMPS[world.city]) {
    drawTrail(c, world, {
      length: 166,
      level: spacing ? 1 : 0.9,
      radius: 19,
      seed: x,
      x,
      y: SHORE + 1,
    });
  }

  c.restore();
};

/** Lays the lamp strip on the river, behind the painting's foreground. */
export const drawLampStrip = (c: Context, world: World) => {
  const strip = contextOf(world.lamps);
  strip.save();
  strip.globalCompositeOperation = "destination-out";
  strip.drawImage(
    world.art.foreground,
    0,
    -LAMP_STRIP.top,
    SCENE.width,
    SCENE.height
  );
  strip.restore();
  c.save();
  c.globalAlpha = world.light.lamps;
  c.globalCompositeOperation = "screen";
  c.drawImage(world.lamps, 0, LAMP_STRIP.top);
  c.restore();
};

export const drawStreetLamps = (c: Context, { city, light }: World) => {
  const power = light.lamps;

  for (const [x, y, spacing] of LAMPS[city]) {
    drawGlow(c, x, y, 44, power * 0.72);

    for (const aside of spacing ? [-spacing, 0, spacing] : [0]) {
      const up = y + (spacing && !aside ? -10 : 0);
      drawGlow(c, x + aside, up, 15, power);
      c.globalAlpha = power;

      if (spacing) {
        c.fillStyle = "#fff6bb";
        dot(c, x + aside, up, 3.8);
      } else {
        c.fillStyle = "#fff3ac";
        c.fillRect(x - 4, y - 6, 4, 13);
        c.fillRect(x + 1, y - 6, 4, 13);
      }
    }

    c.save();
    c.translate(x, city === "paris" ? 693 : 690);
    c.scale(1, 0.22);
    drawGlow(c, 0, 0, 52, power * 0.64);
    c.restore();
  }
};

/** Where the painting's towers have windows: left, right and top */
const TOWERS = [
  [117, 191, 550],
  [242, 312, 536],
  [692, 739, 532],
  [745, 796, 447],
  [1178, 1227, 512],
  [1284, 1336, 496],
  [1344, 1390, 510],
  [1530, 1576, 513],
] as const;

const HIGHLIGHTS: Record<CityId, readonly (readonly [number, number])[]> = {
  paris: [
    [997, 155],
    [997, 196],
    [997, 280],
    [997, 379],
    [968, 404],
    [1024, 404],
    [940, 491],
    [997, 491],
    [1055, 491],
    [906, 540],
    [1081, 540],
  ],
  "phnom-penh": [
    [1003, 373],
    [1003, 439],
    [1003, 478],
    [1075, 469],
    [918, 483],
    [820, 537],
    [717, 560],
    [1276, 511],
    [378, 560],
    [978, 506],
    [883, 550],
    [1046, 546],
  ],
};

interface Pixel {
  b: number;
  g: number;
  r: number;
  x: number;
  y: number;
}

/** Half the Eiffel Tower's width at a height of the painting, and some sky */
const towerHalf = (y: number) => {
  if (y < 210) {
    return 20;
  }

  if (y < 400) {
    return 18 + 0.00056 * (y - 210) ** 2;
  }

  return y < 487 ? 49 + (y - 400) * 0.29 : 84 + (y - 487) * 0.44;
};

/** Where the roofs and trees in front of the tower start, left to right */
const FEET = [
  [902, 557],
  [911, 563],
  [985, 556],
  [1022, 563],
  [1032, 558],
  [1070, 546],
  [1084, 547],
  [1090, 550],
  [1094, 547],
  [1099, 543],
  [Infinity, 531],
] as const;

/** The top of Paris's rows of windows, from left to right */
const SILLS = [
  [310, 568],
  [640, 608],
  [858, 579],
  [930, 591],
  [1080, 623],
  [1230, 571],
  [1475, 577],
  [Infinity, 558],
] as const;

/** The height at `x` along steps that go from left to right */
const stepAt = (steps: readonly (readonly [number, number])[], x: number) =>
  steps.find(([right]) => x < right)?.[1] ?? 0;

/** Told apart from what glows by itself, which is never over 1 */
const PANE = 2;

const PANE_GLOW = 0.95;

/** How much a pixel of the painting glows at night: a pane, stone, or none. */
export const glowInParis = ({ b, g, r, x, y }: Pixel) => {
  if (y >= 146 && y < 563 && Math.abs(x - 997) < towerHalf(y)) {
    const foot = stepAt(FEET, x);

    // The day's sky is painted between the beams: left out, it makes holes
    return (
      smooth(foot, foot - 7, y) * (0.34 + (0.65 * Math.max(r, g, b)) / 255)
    );
  }

  if (y >= 623 || b <= r + 42 || b <= g + 13 || g <= 42 || b <= 95) {
    return 0;
  }

  const window = Math.floor(x / 23) * 37 + Math.floor(y / 24) * 13;

  return y > stepAt(SILLS, x) && window % 11 < 7 ? PANE : 0;
};

/** A window of one of the towers, or of the long low building. */
const isWindow = (x: number, y: number) => {
  if (x > 790 && x < 1095 && y > 565) {
    return true;
  }

  const window = Math.floor(x / 7) * 7 + Math.floor(y / 7) * 3;

  return (
    x % 7 < 4 &&
    y % 7 < 3 &&
    window % 13 < 7 &&
    TOWERS.some(([left, right, top]) => x >= left && x < right && y >= top)
  );
};

const glowInPhnomPenh = ({ b, g, r, x, y }: Pixel) => {
  const glass = y < 613 && y > 445 && b > r + 30 && b > g + 9;

  if (glass && isWindow(x, y)) {
    return PANE;
  }

  const palace = x > 680 && x < 1310 && y >= 338 && y < 649;
  const gold = r > 155 && g > 69 && r > b + 75 && g > b + 18;

  if (!palace || !gold) {
    return 0;
  }

  return y < 586 ? 0.25 + 0.52 * (g / 255) ** 2 : 0.32;
};

const LIT_HEIGHT = 700;

/** Keeps only what glows, in its colour at night; the panes it found. */
const lightPixels = (city: CityId, data: Uint8ClampedArray) => {
  const inParis = city === "paris";
  const glowOf = inParis ? glowInParis : glowInPhnomPenh;
  const panes: [number, number][] = [];
  // Over a million of them: one object for all is ten times as fast
  const pixel: Pixel = { b: 0, g: 0, r: 0, x: 0, y: 0 };

  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % SCENE.width;
    const y = Math.floor(i / 4 / SCENE.width);
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const alpha = data[i + 3] ?? 0;
    pixel.r = data[i] ?? 0;
    pixel.g = g;
    pixel.b = b;
    pixel.x = x;
    pixel.y = y;
    const glow = alpha < 110 ? 0 : glowOf(pixel);
    const pane = glow > 1;
    // The tower is one gold, whatever its iron or the sky behind it is painted
    const bright = Math.max(pixel.r, g, b);
    data[i] = 255;
    data[i + 1] = pane ? 211 : 127 + (inParis ? bright * 0.76 : g) * 0.37;
    data[i + 2] = pane ? 122 : 34 + (inParis ? bright * 0.48 : b) * 0.26;
    data[i + 3] = alpha * (pane ? PANE_GLOW : glow);

    if (pane && x % 5 === 0 && y % 7 === 0) {
      panes.push([x, y]);
    }
  }

  return panes;
};

/** The painting's windows and gold, picked out once and lit from inside. */
const litBuildings = (city: CityId, painting: HTMLImageElement): Art => {
  const layer = canvasOf(SCENE.width, LIT_HEIGHT);
  const c = contextOf(layer);
  c.drawImage(painting, 0, 0, SCENE.width, SCENE.height);
  const pixels = c.getImageData(0, 0, SCENE.width, LIT_HEIGHT);
  const panes = lightPixels(city, pixels.data);
  c.putImageData(pixels, 0, 0);

  for (const [x, y] of panes) {
    drawGlow(c, x, y, 10, 0.23);
  }

  for (const [x, y] of HIGHLIGHTS[city]) {
    drawGlow(c, x, y, city === "paris" ? 32 : 40, 0.57);
  }

  if (city === "paris") {
    c.globalAlpha = 0.95;
    c.fillStyle = "#fff9bd";

    for (const [left, right, y] of [
      [985, 1009, 198],
      [958, 1038, 404],
      [923, 1076, 490],
    ] as const) {
      for (let x = left; x < right; x += 6) {
        c.fillRect(x, y, 2, 2);
      }
    }
  }

  return layer;
};

const lit = new Map<CityId, Art>();

/** The city's lit windows, worked out the first time they are asked for. */
export const lightBuildings = ({ art, city }: Pick<World, "art" | "city">) => {
  const layer = lit.get(city) ?? litBuildings(city, art.background);
  lit.set(city, layer);

  return layer;
};

export const drawLitBuildings = (c: Context, world: World) => {
  c.save();
  c.globalAlpha = world.light.lamps;
  c.drawImage(lightBuildings(world), 0, 0);
  c.restore();
};

/** Bulbs along each day's stall: from, to, height and how many */
const BULBS: Record<
  CityId,
  readonly (readonly [from: number, to: number, up: number, count: number])[]
> = {
  paris: [
    [8, 55, 37, 5],
    [11, 59, 38, 5],
    [15, 26, 38, 2],
    [13, 50, 35, 5],
    [40, 97, 48, 5],
    [13, 46, 36, 5],
    [31, 31, 37, 1],
  ],
  "phnom-penh": [
    [14, 60, 37, 5],
    [14, 58, 33, 5],
    [20, 68, 34, 5],
    [13, 49, 41, 5],
    [41, 68, 49, 4],
    [35, 75, 48, 5],
    [20, 35, 12, 2],
  ],
};

export const bulbsOf = (city: CityId, day: number) => pick(BULBS[city], day);

/** The stall's string of bulbs, `x` being the vendor's own spot. */
export const drawStallLights = (
  c: Context,
  { city, light }: World,
  day: number,
  x: number
) => {
  const power = light.lamps;
  const [from, to, up, count] = bulbsOf(city, day);
  const ground = city === "paris" ? 694 : 691;
  drawGlow(c, x + (from + to) / 2, ground - 22, 43, power * 0.51);
  drawGlow(c, x, ground - 25, 24, power * 0.28);

  for (let i = 0; i < count; i += 1) {
    const along = x + from + ((to - from) * i) / Math.max(1, count - 1);
    drawGlow(c, along, ground - up, count === 1 ? 17 : 10, power);
    c.globalAlpha = power;
    c.fillStyle = "#fff9c6";
    dot(c, along, ground - up, count === 1 ? 2.7 : 1.55);
  }
};
