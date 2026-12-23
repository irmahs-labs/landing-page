import { rand } from "@/lib/format";
import { pickPigeon } from "@/lib/pigeons";

import { clamp } from "./math";

/** A place pigeons land on, and the one there now */
export interface Roost {
  /** Its way off, 0 on its feet to 1 gone */
  away: number;
  /** Its place in PIGEONS */
  bird: number;
  /** Off, caught or by itself, until another comes */
  leaving: boolean;
  /** When it leaves by itself, or when another takes its place */
  turn: number;
}

/** The pigeons on the bank and near us, and those passing over */
export interface Flock {
  /** When the rain or the night last sent them off or let them back */
  changedAt: number;
  roosts: Roost[];
  scared: boolean;
  /** The passing flocks' own clock, which stops when they shelter */
  time: number;
}

/**
 * Where the small ones across the river stand: clear of the lamps and the
 * benches, and far enough apart to tell which
 */
export const QUAY = [492, 520, 548, 1048, 1076, 1104];

/** Those, then the two close to us */
const FAR = QUAY.length;
const ALL = FAR + 2;

/** Seconds on one spot, and seconds before another comes */
const STAY = [45, 150] as const;
const GAP = [6, 14] as const;

export const isNear = (slot: number) => slot >= FAR;

const birdsOf = (roosts: readonly Roost[]) => roosts.map(({ bird }) => bird);

/** Another pigeon for a roost, unlike any other and the one before it */
const landOn = (roost: Roost, roosts: readonly Roost[], time: number) => {
  roost.bird = pickPigeon(birdsOf(roosts));
  roost.leaving = false;
  roost.turn = time + rand(...STAY);
};

export const createFlock = (closed: boolean): Flock => {
  const roosts: Roost[] = [];

  while (roosts.length < ALL) {
    roosts.push({
      away: closed ? 1 : 0,
      bird: pickPigeon(birdsOf(roosts)),
      leaving: false,
      turn: rand(...STAY),
    });
  }

  return { changedAt: 0, roosts, scared: closed, time: 0 };
};

/** Sends one off, and another comes in its place later */
export const startle = (roost: Roost, time: number) => {
  roost.leaving = true;
  roost.turn = time + rand(...GAP);
};

/** All where the weather wants them at once: nothing moves to show the way */
export const settleFlock = (flock: Flock, closed: boolean) => {
  for (const roost of flock.roosts) {
    if (roost.leaving) {
      landOn(roost, flock.roosts, 0);
    }

    roost.away = closed ? 1 : 0;
  }
};

/** They all leave when it rains or gets late, and others come back after. */
export const advanceFlock = (
  flock: Flock,
  { closed, step, time }: { closed: boolean; step: number; time: number }
) => {
  const { roosts } = flock;

  if (flock.scared !== closed) {
    flock.scared = closed;
    flock.changedAt = time;

    for (const roost of roosts.filter(({ away }) => !closed && away === 1)) {
      landOn(roost, roosts, time);
    }
  }

  for (const [i, roost] of roosts.entries()) {
    if (!closed && time >= roost.turn) {
      if (!roost.leaving) {
        startle(roost, time);
      } else if (roost.away === 1) {
        landOn(roost, roosts, time);
      }
    }

    const off = closed || roost.leaving;
    // One after another when they all move at once
    const delay = ((i * 5) % ALL) * (closed ? 0.065 : 0.18);
    const moved = clamp(time - flock.changedAt - delay, 0, step);
    const flight = (isNear(i) ? 1.55 : 3.7) + 0.12 * (i % 3);
    roost.away = clamp(roost.away + (moved * (off ? 1 : -0.78)) / flight);
  }
};
