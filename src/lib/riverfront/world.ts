import type { CityId } from "@/lib/cities";

import type { Air } from "./air";
import type { Art, BirdArt, CityArt, VendorArt } from "./art";
import { canvasOf } from "./art";
import type { Light } from "./daylight";
import { SCENE } from "./math";

export type Context = CanvasRenderingContext2D;

/** One of the two lanes boats cross in */
export interface Lane {
  boat: number;
  /** When it left the edge; none while the river is closed */
  start: number | null;
}

/** The pigeons on the bank, and those passing over */
export interface Flock {
  /** Each pigeon's way off, 0 on the ground to 1 gone */
  away: number[];
  changedAt: number;
  scared: boolean;
  /** The passing flocks' own clock, which stops when they shelter */
  time: number;
}

type DrivePhase =
  | "away"
  | "boarding"
  | "departing"
  | "returning"
  | "selling"
  | "walking";

/** The day's vendor: their art, and where they and their stall are */
export interface Stand {
  art: VendorArt;
  /** 0 on foot to 1 at the wheel */
  board: number;
  day: number;
  /** Steps from their place at the stall */
  offset: number;
  phase: DrivePhase;
  /** When the last customer was served */
  saleAt: number | null;
  shutter: number;
  walk: number;
  /** The stall's distance from its spot */
  x: number;
}

export type Outfit = "business" | "casual" | "dressy";

export type Activity =
  | "admire"
  | "buy"
  | "chat"
  | "eat"
  | "phone"
  | "scroll"
  | "selfie"
  | "work";

/** Someone sent for a walk: one stop on the way, then off the far side */
export interface Trip {
  activity: Activity;
  arrival: number;
  bornAt: number;
  direction: -1 | 1;
  outfit: Outfit;
  person: number;
  seed: number;
  speed: number;
  start: number;
  target: number;
  /** Everything they wear and do, already loaded */
  wardrobe: Wardrobe;
}

export interface Wardrobe {
  calling: readonly Art[];
  eating: readonly Art[];
  sitting: readonly Art[];
  standing: readonly Art[];
  stride: readonly Art[];
  umbrella: readonly Art[];
}

/** One city's riverfront, and everything that moves on it */
export interface World {
  air: Air;
  art: CityArt;
  birds: BirdArt;
  city: CityId;
  /** Rain, or nearly bedtime: the bank empties */
  closed: boolean;
  cloudTravel: number;
  flock: Flock;
  asleep: boolean;
  lanes: [Lane, Lane];
  lamps: HTMLCanvasElement;
  light: Light;
  /** The Moon's angle from the Sun: 0 new, 180 full */
  moon: number;
  people: Trip[];
  rainTravel: number;
  riverPhase: number;
  stand: Stand | null;
  /** Seconds since the scene began, and since the last frame */
  step: number;
  swell: number;
  time: number;
  /** The wind right now, gusts and all, in km/h */
  wind: number;
  windPhase: number;
}

/** The lamps' reflections are drawn on their own strip of river */
export const LAMP_STRIP = { height: 231, top: 710 } as const;

/** When the two boats out as the scene opens had left the edge */
const UNDER_WAY = [-28, -12] as const;

/** Everyone at once where the weather and the hour want them: out, or gone */
export const settleRiver = ({
  closed,
  flock,
  lanes,
}: Pick<World, "closed" | "flock" | "lanes">) => {
  flock.away.fill(closed ? 1 : 0);

  for (const [i, lane] of lanes.entries()) {
    lane.start = closed ? null : (UNDER_WAY[i] ?? null);
  }
};

export const createWorld = (
  city: CityId,
  art: CityArt,
  birds: BirdArt,
  now: Pick<World, "air" | "asleep" | "closed" | "light" | "moon">
): World => ({
  ...now,
  art,
  birds,
  city,
  cloudTravel: 0,
  flock: {
    away: Array.from({ length: 8 }, () => (now.closed ? 1 : 0)),
    changedAt: 0,
    scared: now.closed,
    time: 0,
  },
  lamps: canvasOf(SCENE.width, LAMP_STRIP.height),
  lanes: [
    { boat: 0, start: now.closed ? null : UNDER_WAY[0] },
    { boat: 1, start: now.closed ? null : UNDER_WAY[1] },
  ],
  people: [],
  rainTravel: 0,
  riverPhase: 0,
  stand: null,
  step: 0,
  swell: 0,
  time: 0,
  wind: now.air.speed,
  windPhase: 0,
});
