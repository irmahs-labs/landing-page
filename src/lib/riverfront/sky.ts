import { skyColors } from "./daylight";
import { mixHex, SCENE, smooth, speckle, TAU, wrap } from "./math";
import type { Context, World } from "./world";

export interface Disc {
  /** How well the sun or the moon can be seen, 0–1 */
  shows: number;
  x: number;
  y: number;
}

/** What part of the scene the screen shows, in the scene's own units */
export interface View {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

/** The sun or the moon on its arc, kept inside what the screen shows. */
export const discAt = ({ air, light }: World, view: View): Disc => {
  const width = view.right - view.left;
  const height = view.bottom - view.top;
  const left = view.left + width * 0.36;
  const right = view.left + width * 0.68;
  const low = Math.min(429, view.top + height * 0.51);
  const high = Math.min(low - 75, Math.max(164, view.top + height * 0.21));

  return {
    shows:
      air.view * smooth(0, 0.045, Math.min(light.progress, 1 - light.progress)),
    x: left + (right - left) * light.progress,
    y: low - (low - high) * Math.sin(Math.PI * light.progress),
  };
};

const drawStars = (c: Context, { light, time }: World) => {
  for (let i = 0; i < 125; i += 1) {
    const glow = light.darkness * (0.55 + 0.35 * Math.sin(i + time));
    c.fillStyle = `rgba(255, 244, 210, ${glow})`;
    c.fillRect((i * 377) % 1670, (i * i * 43) % 450, 3, 3);
  }
};

const drawSun = (c: Context, { shows, x, y }: Disc) => {
  c.save();
  c.globalAlpha = Math.sqrt(shows);
  c.fillStyle = "#fff3b0";
  c.shadowColor = "#ffda87";
  c.shadowBlur = 45;
  c.beginPath();
  c.arc(x, y, 53, 0, TAU);
  c.fill();
  c.restore();
};

/** The Moon as it is tonight, lit from the side the Sun is on. */
export const drawMoon = (c: Context, angle: number, disc: Disc) => {
  const radius = 43;
  const waning = angle > 180;
  const half = waning ? 360 - angle : angle;
  c.save();
  c.translate(disc.x, disc.y);
  c.scale(waning ? -1 : 1, 1);
  c.globalAlpha = 0.5 * disc.shows;
  c.fillStyle = "#101a36";
  c.beginPath();
  c.arc(0, 0, radius - 1, 0, TAU);
  c.fill();
  c.globalAlpha = Math.sqrt(disc.shows);
  c.fillStyle = "#fffbe7";
  c.shadowColor = "#dde7ff";
  c.shadowBlur = 14 + 26 * (half / 180);
  c.beginPath();
  c.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2);
  c.ellipse(
    0,
    0,
    radius * Math.abs(Math.cos((half * Math.PI) / 180)),
    radius,
    0,
    Math.PI / 2,
    -Math.PI / 2,
    half < 90
  );
  c.fill();
  c.restore();
};

const drawCloud = (c: Context, seed: number, x: number, y: number) => {
  c.beginPath();

  for (let i = 0; i < 48; i += 1) {
    const across = x + i * 6;
    const up = y - 18 * Math.sin(i * 0.12 + seed) - 9 * Math.sin(i * 0.48);

    const puff =
      4 + Math.sin((i / 48) * Math.PI) * (19 + 10 * Math.sin(i * 0.77 + seed));

    c.moveTo(across + 30, up);
    c.ellipse(across, up, 30, puff, 0, 0, TAU);
  }

  c.fill();
};

const drawClouds = (c: Context, { air, cloudTravel, light }: World) => {
  const clear = air.view === 1 ? 0.21 : 0.44;
  c.save();
  c.fillStyle = air.gray
    ? "#dce4ef32"
    : mixHex("#fff6e9", "#7786ad", light.darkness);
  c.globalAlpha = air.gray ? 0.76 : clear * (1 - light.darkness * 0.72);

  for (let i = 0; i < Math.round(2 + 0.21 * air.cover); i += 1) {
    const x = wrap(i * 377 - cloudTravel * (9 + (i % 4)), 2110) - 330;
    drawCloud(c, i, x, 110 + ((i * 79) % 350));
  }

  c.restore();
};

/** How bright the lightning is right now, 0 most of the time. */
export const lightningAt = ({ air, time }: World) =>
  air.storm
    ? Math.max(0, 1 - wrap(time + 0.12, air.amount === 1 ? 5 : 8) / 0.6) * 0.92
    : 0;

const BOLT = [
  [820, 120],
  [731, 291],
  [790, 270],
  [685, 494],
  [764, 301],
  [704, 320],
] as const;

const drawLightning = (c: Context, flash: number) => {
  c.save();
  c.globalAlpha = flash;
  c.fillStyle = "#cecfff55";
  c.fillRect(0, 0, SCENE.width, SCENE.height);
  c.beginPath();

  for (const [x, y] of BOLT) {
    c.lineTo(x, y);
  }

  c.closePath();
  c.fillStyle = "#f5fbff";
  c.shadowColor = "#bacaff";
  c.shadowBlur = 30;
  c.fill();
  c.restore();
};

export const drawSky = (c: Context, world: World, disc: Disc) => {
  const { air, light } = world;
  const sky = c.createLinearGradient(0, 0, 0, 560);

  for (const [i, color] of skyColors(light, air).entries()) {
    sky.addColorStop(i / 2, color);
  }

  c.fillStyle = sky;
  c.fillRect(0, 0, SCENE.width, SCENE.height);

  if (light.darkness && !air.gray) {
    drawStars(c, world);
  }

  if (disc.shows && light.isDay) {
    drawSun(c, disc);
  }

  drawClouds(c, world);
  const flash = lightningAt(world);

  if (flash) {
    drawLightning(c, flash);
  }
};

const TINTS = {
  Dawn: ["#ff9995", 0.21],
  Day: ["#ffffff", 0],
  Night: ["#071645", 0.53],
  Sunset: ["#ff664a", 0.2],
} as const;

/** The hour's colour over everything already drawn. */
export const drawTint = (c: Context, { air, light }: World) => {
  const shares = [
    [light.from, 1 - light.blend],
    [light.to, light.blend],
  ] as const;

  c.save();

  for (const [sky, share] of shares) {
    const [color, strength] = TINTS[sky];
    c.fillStyle = color;
    c.globalAlpha = strength * share;
    c.fillRect(0, 0, SCENE.width, SCENE.height);
  }

  if (air.gray) {
    c.globalAlpha = 1;
    c.fillStyle = "#243b533d";
    c.fillRect(0, 0, SCENE.width, SCENE.height);
  }

  c.restore();
};

/** A light's broken reflection, always straight below it. */
export interface Trail {
  edge?: string;
  core?: string;
  length: number;
  level: number;
  radius: number;
  seed: number;
  x: number;
  y: number;
}

const shimmer = (seed: number, clock: number) => {
  const tick = Math.floor(clock);
  const ease = smooth(0, 1, clock - tick);

  return speckle(seed + tick) * (1 - ease) + speckle(seed + tick + 1) * ease;
};

export const drawTrail = (
  c: Context,
  { riverPhase, swell }: World,
  {
    core = "#fff3b1",
    edge = "#ffad45",
    length,
    level,
    radius,
    seed,
    x,
    y,
  }: Trail
) => {
  const lanes = radius > 30 ? 4 : 2;
  const clock = riverPhase * (0.82 + 0.45 * swell);

  for (let row = 0; row < length; row += length < 60 ? 3 : 2) {
    const depth = row / length;
    const spread = radius * (0.68 + depth * 0.49) * (0.95 + 0.22 * swell);

    for (let lane = 0; lane < lanes; lane += 1) {
      const key = seed * 109 + row * 19 + lane;
      const aside = (speckle(key) - 0.5) * (lane === 0 ? 0.34 : 1.55);

      const strength =
        0.23 + 0.77 * shimmer(key + 701, clock + speckle(key + 5) * 9);

      const width =
        spread * (0.2 + 0.65 * speckle(key + 3)) * (0.62 + strength * 0.52);

      c.globalAlpha =
        level * (1 - depth) ** 1.15 * strength * (lane === 0 ? 0.97 : 0.68);
      c.fillStyle = lane === 0 ? core : edge;
      c.fillRect(
        x + aside * spread - width / 2,
        y + row + speckle(key + 8) * 0.9,
        width,
        0.8 + speckle(key + 11) * 1.3
      );
    }
  }
};
