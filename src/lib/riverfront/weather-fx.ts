import { canvasOf, contextOf } from "./art";
import type { Art } from "./art";
import { SCENE, speckle, TAU, wrap } from "./math";
import { clipToRiver, SHORE } from "./river";
import { drawTrail, lightningAt } from "./sky";
import type { Context, World } from "./world";

/** The same falling drops for the streaks and for where they land */
const rainOf = ({ air, time }: World) => {
  const pulse = air.showers
    ? 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(time * 0.44)) ** 1.5
    : 1;

  return {
    count: Math.round(750 * air.amount * pulse),
    length: air.drizzle ? 8 : 21,
    /** One streak in so many lands on the river */
    lands: air.storm ? 2 : 3,
    speed: air.drizzle ? 182 : 350,
  };
};

const driftOf = ({ air, wind }: World) =>
  air.side * Math.min(210, wind * (air.snow ? 1.5 : 4));

/** Moves the wind, the clouds and the rain on, and times the dry spell. */
export const advanceAir = (world: World) => {
  const { air, step, time } = world;
  const gust = (0.5 + 0.5 * Math.sin(time * 0.79)) ** 5;
  world.wind = air.speed + (air.gust - air.speed) * gust;
  world.windPhase += step * (0.4 + Math.min(1.7, world.wind / 27));
  world.cloudTravel -= (step * air.side * world.wind) / 12;
  world.rainTravel -= step * driftOf(world);
  world.dry = air.wet ? 0 : world.dry + step;
};

const heightOf = (i: number, time: number, speed: number) =>
  wrap(i * 231 + time * speed, SCENE.height);

/** The soft glow a flash leaves on the river, around its bright streak. */
const drawHalo = (c: Context, flash: number) => {
  const [left, right] = [490, 940];
  const halo = c.createLinearGradient(left, 0, right, 0);
  halo.addColorStop(0, "#788aff00");
  halo.addColorStop(0.5, "#c8d6ffcc");
  halo.addColorStop(1, "#788aff00");
  c.globalAlpha = flash;
  c.fillStyle = halo;
  c.fillRect(left, SHORE, right - left, SCENE.height - SHORE);
};

const landingOf = (i: number) => 744 + ((i * 137) % 185);

const drawRipple = (
  c: Context,
  x: number,
  y: number,
  age: number,
  depth: number
) => {
  const radius = (1 + age * 18) * depth;
  c.globalAlpha = 0.78 * (1 - age / 0.51);
  c.lineWidth = depth;
  c.beginPath();
  c.ellipse(x, y, radius, radius * 0.29, 0, 0, TAU);
  c.stroke();

  if (age >= 0.19) {
    return;
  }

  const u = age / 0.19;

  for (const side of [-1, 1]) {
    c.fillRect(
      x + (side * 5 - 2) * u * depth,
      y - 4 * u * (1 - u) * depth * (side === 1 ? 4 : 6),
      1.6 * depth,
      2 * depth
    );
  }
};

export const drawRainOnRiver = (c: Context, world: World) => {
  const { rainTravel, time } = world;
  const { count, lands, length, speed } = rainOf(world);
  const drift = -driftOf(world);
  const flash = lightningAt(world);
  c.save();
  clipToRiver(c);

  if (flash) {
    c.globalCompositeOperation = "screen";
    drawHalo(c, flash);
    drawTrail(c, world, {
      core: "#ffffff",
      edge: "#c3dbff",
      length: 206,
      level: flash,
      radius: 98,
      seed: 700,
      x: 700,
      y: 735,
    });
    c.globalCompositeOperation = "source-over";
  }

  c.strokeStyle = "#e2f8ff";
  c.fillStyle = "#e2f8ff";

  for (let i = 0; i < count; i += lands) {
    const y = landingOf(i);
    const age = wrap(heightOf(i, time, speed) + length - y, 941) / speed;

    if (age <= 0.51) {
      const x = wrap(
        i * 457 - rainTravel + drift * (age - length / speed),
        SCENE.width
      );

      drawRipple(c, x, y, age, 0.6 + (y - 744) / 230);
    }
  }

  c.restore();
};

const streakOf = ({ air }: World) => {
  if (air.snow) {
    return { color: "#edf8ffbb", width: air.grain ? 1.6 : 3.3 };
  }

  if (air.frozen) {
    return { color: "#bbecff77", width: 1.55 };
  }

  return {
    color: air.storm ? "#edf8ff59" : "#edf8ff42",
    width: air.drizzle ? 1 : 1.55,
  };
};

const drawHail = (c: Context, { air, rainTravel, time }: World) => {
  c.fillStyle = "#f3fcffdf";

  for (let i = 0; i < air.hail; i += 1) {
    const floor = 690 + ((i * 19) % 39);
    const fallen = wrap(i * 347 + time * 490, floor + 150);

    const y =
      fallen < floor
        ? fallen
        : floor - 13 * Math.sin((Math.PI * (fallen - floor)) / 150);

    c.beginPath();
    c.arc(wrap(i * 681 - rainTravel, SCENE.width), y, air.hailSize, 0, TAU);
    c.fill();
  }
};

/** Rain, snow or hail in front of everything. */
export const drawFalling = (c: Context, world: World) => {
  const { air, rainTravel, time } = world;

  if (!air.wet && !air.snow) {
    return;
  }

  const { count, lands, length, speed } = rainOf(world);
  const drift = -driftOf(world);
  const { color, width } = streakOf(world);
  c.save();
  c.lineCap = "round";
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();

  for (let i = 0; i < count; i += 1) {
    const x = wrap(i * 457 - rainTravel, SCENE.width);

    if (air.snow) {
      const y = wrap(
        i * 231 + time * (air.grain ? 83 : 48) + 6 * Math.sin(i + time),
        SCENE.height
      );

      c.moveTo(x, y);
      c.lineTo(x - drift * 0.035, y + (air.grain ? 1 : 2));
    } else {
      const y = heightOf(i, time, speed);

      if (i % lands !== 0 || y + length < landingOf(i)) {
        c.moveTo(x, y);
        c.lineTo(x - (drift * length) / speed, y + length);
      }
    }
  }

  c.stroke();
  drawHail(c, world);
  c.restore();
};

/** Snow or ice along the edge of the bank. */
export const drawWinterBank = (c: Context, { air }: World) => {
  if (!air.frozen && !air.snowDepth) {
    return;
  }

  const depth = Math.min(7, air.snowDepth * 100);
  c.save();
  c.fillStyle = air.frozen ? "#c3ebff77" : "#f4fcffdc";
  c.fillRect(0, 689 - depth, SCENE.width, air.frozen ? 6 : depth);

  for (let i = 0; i < 170; i += 1) {
    c.fillRect(
      (i * 71) % SCENE.width,
      688 - depth + speckle(i) * 12,
      2 + speckle(i * 4) * 12,
      1 + depth * 0.35
    );
  }

  c.restore();
};

const mistBank = (bank: number): Art => {
  const canvas = canvasOf(560, 170);
  const c = contextOf(canvas);

  for (let i = 0; i < 12; i += 1) {
    const crest = Math.sin((i * Math.PI) / 11);
    c.save();
    c.translate(94 + i * 34, 114 - crest * (15 + 35 * speckle(bank * 30 + i)));
    c.scale(
      76 + 18 * speckle(i + 31),
      30 + crest * (23 + 12 * speckle(i + bank))
    );
    const puff = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    puff.addColorStop(0, "#edf6ff91");
    puff.addColorStop(0.52, "#dbe9fb5a");
    puff.addColorStop(1, "#e1efff00");
    c.fillStyle = puff;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  return canvas;
};

let mist: readonly Art[] | null = null;

/** Drawn the first foggy day, then kept */
const mistBanks = () => {
  mist ??= [0, 1, 2, 3].map(mistBank);

  return mist;
};

const HIGH_FOG = [
  [80, 398, 1.28],
  [838, 472, 1.04],
  [1450, 292, 1.22],
  [1960, 480, 0.89],
] as const;

const LOW_FOG = [
  [20, 644, 0.96],
  [684, 695, 0.77],
  [1290, 623, 1.04],
  [1800, 734, 0.8],
] as const;

export const drawFog = (c: Context, { air, light, time }: World) => {
  if (!air.haze) {
    return;
  }

  const banks = mistBanks();
  c.save();

  for (const [patches, pace, strength] of [
    [HIGH_FOG, 14, 0.52],
    [LOW_FOG, 9, 0.61],
  ] as const) {
    c.globalAlpha = air.haze * strength * (1 - light.darkness * 0.42);

    for (const [i, [x, y, size]] of patches.entries()) {
      const bank = banks[i];

      if (bank) {
        const left = wrap(x + 490 - time * pace * (1 + i * 0.11), 2650) - 920;
        const height = 218 * size;
        const top = y + 7 * Math.sin(time * 0.17 + i) - height / 2;
        c.drawImage(bank, left, top, 700 * size, height);
      }
    }
  }

  c.restore();
};
