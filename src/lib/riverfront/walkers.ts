import type { CityId } from "@/lib/cities";

import { loadSheet } from "./art";
import type { Art } from "./art";
import { drawStanding, drawWalking, stepAt } from "./gait";
import type { Walker } from "./gait";
import { clamp, pick, SCENE, TAU } from "./math";
import { groundOf, isSelling, PERSON, VENDOR_X } from "./vendor";
import { REST } from "./world";
import type { Activity, Context, Outfit, Trip, Wardrobe, World } from "./world";

const OUTFITS = ["business", "casual", "dressy"] as const;

/** Drawn on a figure 21 units tall, then scaled to the scene */
const TALL = 21;

const SEATS = [394, 655, 967, 1250] as const;

const SKINS = [
  "#b87545",
  "#ac6642",
  "#f9c798",
  "#ecb17b",
  "#ce854d",
  "#ce854d",
  "#da975a",
  "#c37643",
  "#ffbc94",
  "#f3be8c",
  "#d49468",
  "#c88454",
  "#c27c4a",
  "#bd7548",
  "#e6a973",
  "#c78b65",
  "#794127",
  "#693824",
  "#b97748",
  "#af673f",
] as const;

/** The twenty people and three outfits take turns, never in step. */
export const lookOf = (city: CityId, seed: number) => ({
  outfit: pick(OUTFITS, seed + (city === "paris" ? 0 : 1)),
  person: (seed + (city === "paris" ? 8 : 4)) % 20,
});

const ACTIVITIES: readonly Activity[] = [
  "buy",
  "selfie",
  "scroll",
  "eat",
  "phone",
  "admire",
  "chat",
  "chat",
];

const stopFor = (
  city: CityId,
  outfit: Outfit,
  seed: number,
  slot: number
): readonly [Activity, number] => {
  const key = seed * 37 + slot * 71;

  if (outfit === "business") {
    return slot % 2 === 0
      ? ["work", pick(SEATS, Math.floor(seed / 3) + slot / 2)]
      : ["phone", 460 + (key % 780)];
  }

  const activity = pick(ACTIVITIES, seed + slot + (city === "paris" ? 7 : 0));

  if (activity === "buy") {
    return [activity, VENDOR_X - 28];
  }

  if (activity === "chat") {
    return [activity, 1110 + 30 * (seed % 2)];
  }

  return [activity, slot % 2 ? 999 + (key % 310) : 460 + (key % 290)];
};

/** Someone's whole walk from where they were sent: one stop, then away. */
export const planTrip = (
  city: CityId,
  seed: number,
  start: number,
  bornAt: number
): Omit<Trip, "wardrobe"> => {
  const { outfit, person } = lookOf(city, seed);
  const direction = start < SCENE.width / 2 ? 1 : -1;
  const speed = 24 + ((seed * 7) % 17);

  const trip: Omit<Trip, "wardrobe"> = {
    activity: "admire",
    // Never: with nowhere to stop, they walk straight on
    arrival: Infinity,
    bornAt,
    direction,
    outfit,
    person,
    seed,
    speed,
    start,
    target: start,
  };

  for (let slot = 0; slot < 8; slot += 1) {
    const [activity, target] = stopFor(city, outfit, seed, slot);
    const distance = (target - start) * direction;

    if (distance > 24) {
      return { ...trip, activity, arrival: distance / speed, target };
    }
  }

  return trip;
};

type State = Activity | "walk";

interface Moment {
  age: number;
  /** Seconds since they reached their stop; before it, less than 0 */
  rest: number;
  state: State;
  x: number;
}

/** Where someone is on their walk, and what they are doing. */
export const tripAt = (
  {
    activity,
    arrival,
    bornAt,
    direction,
    speed,
    start,
    target,
  }: Omit<Trip, "wardrobe">,
  time: number
): Moment => {
  const age = time - bornAt;
  const rest = age - arrival;

  if (rest >= 0 && rest < REST) {
    return { age, rest, state: activity, x: target };
  }

  const walked = rest >= REST ? age - REST : age;

  return { age, rest, state: "walk", x: start + direction * speed * walked };
};

const twenty = (sheet: readonly Art[], row: number) =>
  sheet.slice(row * 20, (row + 1) * 20);

/** Everything someone wears and does, fetched the first time it is needed. */
export const loadWardrobe = async (
  city: CityId,
  outfit: Outfit
): Promise<Wardrobe> => {
  const name = outfit === "business" ? outfit : `${city}-${outfit}`;
  const special = city === "phnom-penh" && outfit === "casual";

  const [sheet, sitting, stride] = await Promise.all([
    loadSheet(`walkers/${name}`),
    outfit === "business" ? loadSheet("walkers/laptop") : [],
    special ? loadSheet("walkers/stride") : [],
  ]);

  return {
    calling: twenty(sheet, 1),
    eating: twenty(sheet, 2),
    sitting,
    standing: twenty(sheet, 0),
    stride,
    umbrella: twenty(sheet, 3),
  };
};

interface Scene extends Moment {
  direction: -1 | 1;
  trip: Trip;
}

const HEART = [
  "0110110",
  "1111111",
  "1111111",
  "0111110",
  "0011100",
  "0001000",
] as const;

/** A little heart when someone new appears. */
const drawHeart = (c: Context, age: number) => {
  c.save();
  c.globalAlpha = Math.min(1, 2.6 - age);
  c.translate(0, -23 - age * 8);
  c.scale(2, 2);
  c.fillStyle = "#ff4960";

  for (const [y, row] of HEART.entries()) {
    for (const [x, cell] of [...row].entries()) {
      if (cell === "1") {
        c.fillRect(x - 3, y - 6, 1, 1);
      }
    }
  }

  c.restore();
};

type Point = [x: number, y: number];

const ARMS: Record<"buy" | "scroll" | "selfie", { elbow: Point; hand: Point }> =
  {
    buy: { elbow: [2.7, -10.9], hand: [6, -11] },
    scroll: { elbow: [2.7, -10.9], hand: [4.6, -12.8] },
    selfie: { elbow: [3.7, -14.2], hand: [7.2, -17.6] },
  };

const drawDot = (
  c: Context,
  x: number,
  y: number,
  radius: number,
  color: string
) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, radius, 0, TAU);
  c.fill();
};

/** What the day's vendor sells, in the buyer's hand. */
const drawPurchase = (c: Context, day: number) => {
  if (day === 3) {
    c.fillStyle = "#ac6540";
    c.fillRect(1, -2, 2, 3);
    c.fillStyle = "#ffecb4";
    c.fillRect(1, -2, 2, 1);
  } else if (day === 1 || day === 5) {
    c.fillStyle = "#d49345";
    c.fillRect(-0.53, -0.85, 1.06, 1.65);
    drawDot(c, 0, -1.2, 1.04, day === 1 ? "#e83937" : "#ffb4bc");
  } else {
    c.fillStyle = "#cc701b";
    c.fillRect(-1.25, -1, 2.5, 1.6);
    c.fillStyle = "#ffdd98";
    c.fillRect(-1.2, -1, 2.4, 0.8);
  }
};

const drawPhone = (
  c: Context,
  state: "scroll" | "selfie",
  age: number,
  skin: string
) => {
  const scrolling = state === "scroll";
  c.rotate(scrolling ? 0.22 : -0.13);
  c.fillStyle = "#192330";
  c.fillRect(-0.85, -2.5, 1.7, 3.2);
  c.fillStyle = "#bbecff";
  c.fillRect(-0.6, -2.15, 0.85, 2.1);
  drawDot(c, -0.52, scrolling ? 0.5 * Math.sin(age * 6) - 0.5 : 0, 0.46, skin);

  // The flash
  if (!scrolling && age % 2.6 < 0.19) {
    c.fillStyle = "white";
    c.fillRect(-2, -3, 4, 0.65);
    c.fillRect(0, -5, 0.65, 4);
  }
};

/** The far arm, reaching out from behind them. */
const drawReach = (
  c: Context,
  state: "buy" | "scroll" | "selfie",
  { age, day, skin }: { age: number; day: number; skin: string }
) => {
  const { elbow, hand } = ARMS[state];
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(0, -14);
  c.lineTo(...elbow);
  c.lineTo(...hand);
  c.strokeStyle = "#583726";
  c.lineWidth = 1.45;
  c.stroke();
  c.strokeStyle = skin;
  c.lineWidth = 1.05;
  c.stroke();
  c.translate(...hand);

  if (state === "buy") {
    drawPurchase(c, day);
  } else {
    drawPhone(c, state, age, skin);
  }

  c.restore();
};

const drawChat = (c: Context) => {
  c.fillStyle = "#fff8dd";
  c.fillRect(2, -27, 9, 5);
  c.fillRect(3, -23, 2, 2);
  c.fillStyle = "#362839";
  c.fillRect(4, -25, 1, 1);
  c.fillRect(7, -25, 1, 1);
};

const drawLaptop = (c: Context) => {
  c.fillStyle = "#402724";
  c.fillRect(-8, -5, 6, 5);
  c.fillStyle = "#986035";
  c.fillRect(-7, -4, 4, 2);
  c.fillStyle = "#482721";
  c.fillRect(-6, -6, 2, 1);
};

/** One umbrella closes so many seconds after another, each this quickly */
const NEXT_ONE = 0.4;
const FOLD = 0.35;

/**
 * How open someone's umbrella is, 0 to 1. All are up while it rains; once it
 * stops they close one after another, and whoever comes later has none.
 */
export const umbrellaAt = (
  { bornAt, seed }: Pick<Trip, "bornAt" | "seed">,
  { air, dry, time }: Pick<World, "air" | "dry" | "time">
) => {
  if (air.wet) {
    return 1;
  }

  return bornAt > time - dry
    ? 0
    : 1 - clamp((dry - (seed % 5) * NEXT_ONE) / FOLD);
};

/** Only the top of the umbrella, over someone sitting or folding it away. */
const drawShelter = (
  c: Context,
  umbrella: Art,
  { open, sitting }: { open: number; sitting: boolean }
) => {
  const top = sitting ? -24 : -27;
  const width = (27.2 * umbrella.width) / umbrella.height;
  c.save();
  c.scale(open, 1);
  c.beginPath();
  c.rect(-16, top, 32, 5.6);
  c.clip();
  c.drawImage(umbrella, -width / 2, top, width, 27.2);
  c.restore();
  c.fillStyle = "#593d2e";
  c.fillRect(-3, top + 5, 0.42, 12);
};

const postureOf = (
  { calling, eating, sitting, standing }: Wardrobe,
  { outfit, person }: Trip,
  state: State
) => {
  if (state === "phone") {
    return pick(calling, person);
  }

  if (state === "eat" && outfit !== "business") {
    return pick(eating, person);
  }

  return pick(state === "work" ? sitting : standing, person);
};

/** Someone out for a walk, their feet on the ground at the origin. */
const drawBody = (
  c: Context,
  world: World,
  { direction, state, trip, x }: Scene
) => {
  const { outfit, person, seed, wardrobe } = trip;
  const skin = pick(SKINS, person);
  const step = stepAt(x, PERSON, direction, seed);
  const umbrella = pick(wardrobe.umbrella, person);
  const open = umbrellaAt(trip, world);

  const walker: Walker = {
    art: postureOf(wardrobe, trip, state),
    city: world.city,
    index: person,
    skin,
    wear: outfit,
  };

  if (open === 1 && state !== "work") {
    const covered = { ...walker, art: umbrella, rain: true };

    if (state === "walk") {
      drawWalking(c, covered, TALL, step);
    } else {
      drawStanding(c, covered, TALL);
    }

    return;
  }

  if (open) {
    drawShelter(c, umbrella, { open, sitting: state === "work" });
  }

  if (state !== "walk") {
    const height = state === "work" ? 18 : TALL;
    const width = (height * walker.art.width) / walker.art.height;
    const left = state === "work" ? 0.27 : 0.5;
    c.drawImage(walker.art, -width * left, -height, width, height);

    return;
  }

  // One of them has a walk painted by hand
  if (wardrobe.stride.length && person === 4) {
    const size = TALL * (1 + pick([0, -0.013, 0.009, 0.018], step));
    c.drawImage(
      pick(wardrobe.stride, step),
      (-size * 192) / 462,
      (-size * 480) / 462,
      (size * 384) / 462,
      (size * 512) / 462
    );

    return;
  }

  drawWalking(c, walker, TALL, step);
};

const drawPerson = (c: Context, world: World, scene: Scene) => {
  const { age, direction, state, trip, x } = scene;
  c.save();
  c.translate(Math.round(x), groundOf(world.city));
  c.scale((direction * PERSON) / TALL, PERSON / TALL);
  c.fillStyle = "#21132788";
  c.fillRect(-5, 0, 12, 1);

  // They drop in from above
  if (age < 0.45) {
    c.translate(0, -32 * (1 - age / 0.45) ** 2);
  }

  if (state === "selfie" || state === "scroll" || state === "buy") {
    drawReach(c, state, {
      age,
      day: world.stand?.day ?? 0,
      skin: pick(SKINS, trip.person),
    });
  }

  drawBody(c, world, scene);

  if (state === "work") {
    drawLaptop(c);
  }

  if (state === "chat" && Math.sin(age * 4) > 0) {
    drawChat(c);
  }

  if (age < 2.6) {
    drawHeart(c, age);
  }

  c.restore();
};

/** What someone does at their stop, once the vendor and others are counted. */
const settle = (scene: Scene, world: World, taken: Set<number>): Scene => {
  const { rest, state, trip, x } = scene;
  const day = world.stand?.day ?? 0;

  if (state === "walk") {
    return scene;
  }

  if (umbrellaAt(trip, world) === 1) {
    return state === "work" ? scene : { ...scene, state: "admire" };
  }

  if (taken.has(x)) {
    return { ...scene, state: trip.outfit === "business" ? "phone" : "scroll" };
  }

  taken.add(x);

  if (state !== "buy") {
    return scene;
  }

  // The painter and the musician have nothing to hand over
  if (!world.stand || !isSelling(world) || day === 2 || day === 6) {
    return { ...scene, state: "selfie" };
  }

  world.stand.saleAt = world.time - rest;

  return { ...scene, direction: 1, state: rest > 3.5 ? "eat" : "buy" };
};

export const drawBenches = (c: Context, city: CityId) => {
  for (const x of SEATS) {
    c.save();
    c.translate(x, groundOf(city));
    c.scale(1.45, 1.45);
    c.fillStyle = "#41344966";
    c.fillRect(-15, 0, 32, 1);
    c.fillStyle = "#292835";
    c.fillRect(-11, -9, 2, 9);
    c.fillRect(10, -9, 2, 9);

    for (const up of [-9, -6, -4]) {
      c.fillStyle = "#633621";
      c.fillRect(-14, up, 28, 2);
      c.fillStyle = "#d39054";
      c.fillRect(-14, up, 28, 1);
    }

    c.restore();
  }
};

/** Everyone still on the bank; those past the screen's edge have left. */
export const drawPeople = (
  c: Context,
  world: World,
  visible: { left: number; right: number }
) => {
  const taken = new Set<number>();

  world.people = world.people.filter((trip) => {
    const { x } = tripAt(trip, world.time);

    return x > visible.left - 32 && x < visible.right + 32;
  });

  const scenes = world.people.map((trip) =>
    settle(
      { ...tripAt(trip, world.time), direction: trip.direction, trip },
      world,
      taken
    )
  );

  for (const scene of scenes) {
    const { state, x } = scene;

    if (state === "chat") {
      const company = scenes.some(
        (other) => other.state === "chat" && Math.abs(other.x - x) === 30
      );

      // Two chatting face each other; one alone is on the phone
      drawPerson(c, world, {
        ...scene,
        direction: x === 1110 ? 1 : -1,
        state: company ? "chat" : "phone",
      });
    } else {
      drawPerson(c, world, scene);
    }
  }
};
