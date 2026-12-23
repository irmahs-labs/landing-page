import type { CityId } from "@/lib/cities";

import { canvasOf, contextOf } from "./art";
import type { Art } from "./art";
import { pick, wrap } from "./math";
import type { Context, Outfit } from "./world";

/** Who is walking: a vendor, or a walker by their clothes */
export type Wear = "vendor" | Outfit;

export interface Walker {
  art: Art;
  city: CityId;
  /** Which of the twenty, or the vendor's weekday */
  index: number;
  /** Holding an umbrella, so both arms are busy */
  rain?: boolean;
  skin: string;
  wear: Wear;
}

interface Rig {
  /** The figure's lowest row, its height, and the middle of its waist */
  base: number;
  frames: readonly Art[];
  height: number;
  pivot: number;
}

/** Where a figure's clothes end, from the top: trousers near the middle */
const HEMS: Record<CityId, Record<Wear, readonly number[]>> = {
  paris: {
    business: [
      0.8, 0.56, 0.58, 0.56, 0.86, 0.56, 0.59, 0.56, 0.59, 0.56, 0.82, 0.56,
      0.58, 0.56, 0.91, 0.56, 0.56, 0.56, 0.9, 0.56,
    ],
    casual: [
      0.81, 0.55, 0.55, 0.55, 0.57, 0.55, 0.89, 0.55, 0.86, 0.55, 0.84, 0.55,
      0.55, 0.55, 0.89, 0.55, 0.55, 0.55, 0.87, 0.55,
    ],
    dressy: [
      0.9, 0.76, 0.88, 0.55, 0.94, 0.55, 0.94, 0.55, 0.92, 0.78, 0.96, 0.6,
      0.94, 0.6, 0.97, 0.55, 0.95, 0.8, 0.93, 0.8,
    ],
    vendor: [0.78, 0.74, 0.56, 0.55, 0.74, 0.78, 0.56],
  },
  "phnom-penh": {
    business: [
      0.8, 0.56, 0.58, 0.56, 0.86, 0.56, 0.59, 0.56, 0.59, 0.56, 0.82, 0.56,
      0.58, 0.56, 0.91, 0.56, 0.56, 0.56, 0.9, 0.56,
    ],
    casual: [
      0.55, 0.55, 0.78, 0.55, 0.55, 0.55, 0.55, 0.55, 0.79, 0.55, 0.55, 0.55,
      0.55, 0.55, 0.55, 0.55, 0.92, 0.55, 0.55, 0.55,
    ],
    dressy: [0.9, 0.84],
    vendor: [0.84, 0.9, 0.8, 0.86, 0.56, 0.86, 0.85],
  },
};

const SOLID = 120;

/** Reads a figure's outline and colours off its picture. */
const measure = (art: Art, umbrella: boolean) => {
  const { height, width } = art;
  const { data } = contextOf(art).getImageData(0, 0, width, height);

  const solid = (x: number, y: number) =>
    (data[4 * (y * width + x) + 3] ?? 0) > SOLID;

  let left = width;
  let right = 0;
  let top = height;
  let base = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (solid(x, y)) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        base = Math.max(base, y);
      }
    }
  }

  const canopy = umbrella ? Math.round((base - top + 1) * 0.227) : 0;
  top += canopy;
  const tall = base - top + 1;

  /** The figure's edges at a height, 0 the head to 1 the feet */
  const edges = (level: number): readonly [number, number] => {
    const y = top + Math.floor(tall * level);

    const inside = Array.from({ length: width }, (_, x) => x).filter((x) =>
      solid(x, y)
    );

    return [inside[0] ?? right, inside.at(-1) ?? left];
  };

  const middle = (level: number) => {
    const [from, to] = edges(level);

    return (from + to) / 2;
  };

  /** The average colour around a spot, or `other` where there is none */
  const colorAt = (level: number, across: number, other: string) => {
    const [from, to] = edges(level);
    const x = Math.round(from + (to - from) * across);
    const y = top + Math.floor(tall * level);
    const sum = [0, 0, 0];
    let count = 0;

    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        if (solid(x + dx, y + dy)) {
          const at = 4 * ((y + dy) * width + x + dx);
          count += 1;

          for (let i = 0; i < 3; i += 1) {
            sum[i] = (sum[i] ?? 0) + (data[at + i] ?? 0);
          }
        }
      }
    }

    return count
      ? `rgb(${sum.map((total) => Math.round(total / count)).join(", ")})`
      : other;
  };

  return { base, canopy, colorAt, edges, left, middle, right, tall, top };
};

type Figure = ReturnType<typeof measure>;

const pivotOf = (figure: Figure, wear: Wear, rain: boolean) => {
  if (rain) {
    return figure.middle(0.52);
  }

  if (wear === "vendor") {
    return figure.middle(0.72);
  }

  return figure.middle(wear === "business" ? 0.87 : 0.48);
};

/** Eight steps of a walk, on a figure 100 units tall */
const FOOT = [25, 12, 0, -13, -25, -31, -12, 14] as const;
const LIFT = [0, 0, 0, 0, 0, 8, 13, 7] as const;
const KNEE = [0, 3, 2, 1, 1, 3, 13, 11] as const;
const BOB = [0, 1.5, -1, -1.7] as const;

type Point = readonly [x: number, y: number];

const drawLimb = (
  c: Context,
  from: Point,
  to: Point,
  width: number,
  color: string
) => {
  c.lineCap = "round";

  for (const [line, ink] of [
    [width + 1.6, "#251824"],
    [width, color],
    [width * 0.48, "#fff2dc22"],
  ] as const) {
    c.strokeStyle = ink;
    c.lineWidth = line;
    c.beginPath();
    c.moveTo(...from);
    c.lineTo(...to);
    c.stroke();
  }
};

interface Colors {
  calf: string;
  pant: string;
  shoe: string;
  sleeve: string;
}

const drawLeg = (
  c: Context,
  step: number,
  { bob, colors, long }: { bob: number; colors: Colors; long: boolean }
) => {
  const span = long ? 0.68 : 1;
  const foot: Point = [pick(FOOT, step) * span, -4 - pick(LIFT, step) * span];
  const hip = -43 + bob;

  const knee: Point = [
    foot[0] / 2 + pick(KNEE, step) * span,
    (hip + foot[1]) / 2,
  ];

  const width = long ? 8 : 11;
  drawLimb(c, [0, hip], knee, width + 1, colors.pant);
  drawLimb(c, knee, foot, width - 1, colors.calf);
  drawLimb(
    c,
    [foot[0] - 2, foot[1] + 1],
    [foot[0] + 7, foot[1] + (step === 5 ? 5 : 1)],
    4.6,
    colors.shoe
  );
};

const drawBriefcase = (c: Context, hand: number) => {
  c.fillStyle = "#35222a";
  c.fillRect(hand - 3, -34, 7, 5);
  c.fillRect(hand - 11, -31, 22, 14);
  c.fillStyle = "#78432b";
  c.fillRect(hand - 10, -30, 20, 6);
  c.fillStyle = "#ffc67f";
  c.fillRect(hand - 1, -26, 2, 3);
};

/** The arm on our side, with a briefcase for those in business. */
const drawNearArm = (
  c: Context,
  { city, skin, wear }: Pick<Walker, "city" | "skin" | "wear">,
  swing: number,
  sleeve: string
) => {
  const business = wear === "business";
  const hand = -(business ? 9 : 18) * swing - 2;
  const elbow = hand * 0.59 - 2;
  const bareArm = city === "phnom-penh" && wear === "casual";
  drawLimb(c, [-3, -67], [elbow, -51], 7.5, sleeve);
  drawLimb(c, [elbow, -51], [hand, -37], 5.6, bareArm ? skin : sleeve);
  drawLimb(c, [hand, -38], [hand + 1, -34], 4.7, skin);

  if (business) {
    drawBriefcase(c, hand);
  }
};

/** One of the eight steps: painted head and clothes, drawn legs and arms. */
const drawStep = (
  { art, city, index, rain = false, skin, wear }: Walker,
  figure: Figure,
  pivot: number,
  step: number
): Art => {
  const { canopy, colorAt, edges, left, right, tall, top } = figure;
  const hem = pick(HEMS[city][wear], index);
  const long = hem > 0.65;
  const business = wear === "business";
  const frame = canvasOf(160, rain ? 152 : 112);
  const c = contextOf(frame);
  const bob = pick(BOB, step);
  const swing = Math.cos((step * Math.PI) / 4);

  const colors: Colors = {
    calf: colorAt(0.87, 0.55, skin),
    pant: colorAt(0.73, 0.74, skin),
    shoe: colorAt(0.96, 0.5, skin),
    sleeve: colorAt(0.39, 0.23, skin),
  };

  c.translate(80, rain ? 148 : 108);
  drawLeg(c, (step + 4) % 8, { bob, colors, long });
  // The far leg is in the shade
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "#160f264f";
  c.fillRect(-60, -52, 120, 54);
  c.globalCompositeOperation = "source-over";
  drawLeg(c, step, { bob, colors, long });
  c.translate(0, bob);

  const band = (from: number, to: number) => {
    c.drawImage(
      art,
      left,
      top + tall * from,
      right - left + 1,
      tall * (to - from),
      ((left - pivot) * 100) / tall,
      100 * from - 100,
      ((right - left + 1) * 100) / tall,
      100 * (to - from)
    );
  };

  const armless = rain || wear === "vendor";

  if (!armless && !business && !long) {
    drawLimb(c, [0, -66], [18 * swing, -42], 6, colors.sleeve);
    drawLimb(c, [18 * swing, -42], [21 * swing, -37], 4, skin);
  }

  band(-canopy / tall, 0.54);

  if (hem > 0.54 || (rain && business)) {
    c.save();
    c.translate(0, -46);
    c.transform(1, 0, 0.065 * swing, 1, 0, 0);
    c.translate(0, 46);

    if (rain && business) {
      band(0.535, Math.max(0.82, hem));
    } else if (business && long) {
      // The skirt's bare side, so the painted briefcase isn't there twice
      const [, side] = edges(0.7);
      c.drawImage(
        art,
        side - tall * 0.043,
        top + tall * 0.54,
        tall * 0.04,
        tall * (hem - 0.54),
        -9,
        -47,
        19,
        100 * (hem - 0.53)
      );
    } else {
      band(0.535, hem);
    }

    c.restore();
  }

  if (!armless && (!long || business)) {
    drawNearArm(c, { city, skin, wear }, swing, colors.sleeve);
  }

  return frame;
};

const rigs = new WeakMap<Art, Rig>();

/** A figure's measures and its eight steps, worked out once. */
export const rigOf = (walker: Walker): Rig => {
  const known = rigs.get(walker.art);

  if (known) {
    return known;
  }

  const { rain = false, wear } = walker;
  const figure = measure(walker.art, rain);
  const pivot = pivotOf(figure, wear, rain);

  const rig: Rig = {
    base: figure.base,
    frames: Array.from({ length: 8 }, (_, step) =>
      drawStep(walker, figure, pivot, step)
    ),
    height: figure.tall,
    pivot,
  };

  rigs.set(walker.art, rig);

  return rig;
};

/** Which step comes at a distance, so feet never slide on the ground. */
export const stepAt = (
  distance: number,
  height: number,
  direction: number,
  seed: number
) => Math.floor(wrap((direction * distance) / (height * 0.137) + seed * 3, 8));

/** Someone walking, their feet at the origin. */
export const drawWalking = (
  c: Context,
  walker: Walker,
  height: number,
  step: number
) => {
  const frame = pick(rigOf(walker).frames, step);
  const above = walker.rain ? 1.48 : 1.08;
  c.drawImage(
    frame,
    -0.8 * height,
    -above * height,
    1.6 * height,
    (frame.height / 100) * height
  );
};

/** Someone standing, their feet at the origin. */
export const drawStanding = (c: Context, walker: Walker, height: number) => {
  const { art } = walker;
  const rig = rigOf(walker);
  const scale = height / rig.height;
  c.drawImage(
    art,
    -rig.pivot * scale,
    -(rig.base + 1) * scale,
    art.width * scale,
    art.height * scale
  );
};
