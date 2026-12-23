import { mixHex, SCENE, wrap } from "./math";
import { drawTrail } from "./sky";
import type { Disc } from "./sky";
import type { Context, World } from "./world";

/** Where the river starts, under the quay */
export const SHORE = 735;

export const clipToRiver = (c: Context) => {
  c.beginPath();
  c.rect(0, SHORE, SCENE.width, SCENE.height - SHORE);
  c.clip();
};

/** Moves the river on: wind raises the swell, and carries it its way. */
export const advanceRiver = (world: World) => {
  const target = Math.min(
    1,
    0.08 + world.wind * 0.017 + world.air.amount * 0.24
  );

  world.swell = world.swell
    ? world.swell + (target - world.swell) * (1 - Math.exp(-world.step * 1.35))
    : target;
  world.riverPhase -= world.air.side * world.step * (0.95 + 1.23 * world.swell);
};

const waveAt = ({ riverPhase, swell }: World, x: number, y: number) => {
  const phase = x * 0.018 + y * 0.073 + riverPhase;

  return (
    (0.57 + (y - 734) * 0.0037) *
    swell *
    10 *
    (Math.sin(phase) +
      0.29 * Math.sin(1.86 * phase + riverPhase * 0.31 + y * 0.14))
  );
};

/** A hull's height and tilt: level until the wind picks up. */
export const hullAt = (
  world: World,
  x: number,
  y: number,
  width: number
): readonly [y: number, tilt: number] => {
  if (world.air.speed <= 25) {
    return [y, 0];
  }

  const bob = 0.2 * Math.min(1, (world.air.speed - 25) / 20);
  const span = width * 0.32;
  const rise = waveAt(world, x + span, y) - waveAt(world, x - span, y);

  return [
    y + bob * waveAt(world, x, y),
    Math.atan2(rise, 2 * span) * 0.53 * bob,
  ];
};

const drawGlints = (c: Context, world: World) => {
  const { riverPhase, swell } = world;

  for (let i = 0; i < 155; i += 1) {
    const y = 744 + ((i * 73) % 190);
    const depth = (y - 734) / 207;
    const x = wrap(i * 419 - riverPhase * (42 + 12 * depth), 1840) - 84;
    const length = (13 + (i % 9) * 4) * (depth + 0.55);
    const top = y + waveAt(world, x, y);
    const lift = 7 * swell * depth;
    c.globalAlpha =
      (0.08 + 0.38 * swell) *
      (0.55 + 0.45 * Math.sin(i * 57 + riverPhase * 1.7));
    c.fillStyle = "#073e62";
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x + length * 0.48, top - 2 - lift, x + length, top + 1);
    c.fill();
    c.strokeStyle = "#e2faff";
    c.lineWidth = 1 + 1.5 * depth * swell;
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(
      x + length * 0.44,
      top - 3 - lift,
      x + length * 0.84,
      top - 1
    );
    c.stroke();
  }
};

export const drawRiver = (c: Context, world: World) => {
  const { water } = world.art;
  c.drawImage(water, 0, 0, SCENE.width, SCENE.height);
  c.save();
  clipToRiver(c);

  for (let y = SHORE; y < SCENE.height; y += 3) {
    const shift =
      (0.55 + (y - 734) / 207) *
      world.swell *
      (8 * Math.sin(y * 0.34 + world.riverPhase) +
        3 * Math.sin(y * 5 + world.riverPhase * 2));

    c.drawImage(water, 0, y, SCENE.width, 3, shift - 17, y, 1706, 3);
  }

  drawGlints(c, world);
  c.restore();
};

/** The sky's light on the water: core, edge, strength and width */
const SKY_TRAILS = {
  Dawn: ["#fff1c4", "#ffaf84", 0.87, 77],
  Day: ["#fffff5", "#ffe6a1", 0.84, 52],
  Night: ["#f0f8ff", "#b0d7ff", 0.92, 44],
  Sunset: ["#fff5b4", "#ff963c", 1, 86],
} as const;

/** The sun's or the moon's path across the river. */
export const reflectSky = (c: Context, world: World, disc: Disc) => {
  const { blend, from, isDay, to } = world.light;
  // A crescent lights the river less than a full moon does
  const moonlight = (1 - Math.cos((world.moon * Math.PI) / 180)) / 2;
  const shows = disc.shows * (isDay ? 1 : moonlight);

  if (!shows) {
    return;
  }

  const [coreA, edgeA, powerA, widthA] = SKY_TRAILS[from];
  const [coreB, edgeB, powerB, widthB] = SKY_TRAILS[to];
  const core = mixHex(coreA, coreB, blend);
  const edge = mixHex(edgeA, edgeB, blend);
  const width = widthA + (widthB - widthA) * blend;
  const level = shows * (powerA + (powerB - powerA) * blend);
  c.save();
  clipToRiver(c);
  c.globalCompositeOperation = "screen";
  // A soft wash between the bright glints
  c.save();
  c.translate(disc.x, 830);
  c.scale(width * (1.55 - shows * 0.35), 195);
  const wash = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  wash.addColorStop(0, edge);
  wash.addColorStop(1, `${edge}00`);
  c.fillStyle = wash;
  c.globalAlpha = level * 0.36;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  drawTrail(c, world, {
    core,
    edge,
    length: 206,
    level,
    radius: width,
    seed: 537,
    x: disc.x,
    y: SHORE,
  });
  drawTrail(c, world, {
    core,
    edge: core,
    length: 206,
    level: level * 0.83,
    radius: width * 0.44,
    seed: 151,
    x: disc.x,
    y: SHORE + 1,
  });
  c.restore();
};
