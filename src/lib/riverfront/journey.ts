import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";

import { clamp, mixHex, smooth, speckle, TAU } from "./math";

/**
 * The way from one city to the other: a bank of clouds crosses the screen, and
 * the city changes behind it. The clouds are a layer of their own that the
 * browser moves by itself, so they glide on whatever else the page is doing.
 */

/** How far along the bank is: 0 before it comes, 1 once it has gone by */
export type Way = number;

/** The clouds hide everything: where they wait for a city still loading */
export const HALFWAY: Way = 0.5;

/** The page the clouds cross, in pixels, and how large the scene is on it */
export interface Page {
  height: number;
  scale: number;
  width: number;
}

/** The bank's ragged ends, in the scene's units, past which it hides all */
const MARGIN = 300;

/** How much wider than the page it is, for the city to change unseen */
const SPARE = 0.3;

/** Pixels a millisecond, and the shortest and longest crossings */
const SPEED = 1.8;
const CROSSING = [1300, 2600] as const;

/** How fast the bank comes and goes, beside its average */
const CRUISE = 0.8;
const SAMPLES = 32;

const sizeOf = ({ scale, width }: Page) => {
  const margin = MARGIN * scale;
  const bank = width * (1 + SPARE) + 2 * margin;

  return { bank, margin, path: width + bank };
};

/** Where the bank starts and ends on the page. */
export const bankAt = (way: Way, direction: -1 | 1, page: Page) => {
  const { bank, path } = sizeOf(page);
  const left = direction === 1 ? page.width - way * path : way * path - bank;

  return { left, right: left + bank };
};

/** Whether the bank hides the whole page. */
export const hidesAll = (way: Way, page: Page) => {
  const { left, right } = bankAt(way, 1, page);
  const { margin } = sizeOf(page);

  return left <= -margin && right >= page.width + margin;
};

/** The clouds come from where the other city is. */
export const directionTo = (from: CityId, to: CityId) =>
  CITIES[to].lon > CITIES[from].lon ? 1 : -1;

/** A move from one point of the way to another, at any speed to begin with */
export interface Course {
  /** Milliseconds */
  duration: number;
  from: Way;
  goal: Way;
  /** Of the whole way, per millisecond */
  speed: number;
  endSpeed: number;
}

/** A course that carries on from `speed`, and stops only to wait halfway. */
export const courseTo = (
  goal: Way,
  { from, speed }: Pick<Course, "from" | "speed">,
  page: Page
): Course => {
  const crossing = clamp(sizeOf(page).path / SPEED, ...CROSSING);
  const ahead = goal - from;
  const duration = crossing * (Math.abs(ahead) + 0.15);
  const heading = Math.sign(ahead);
  const most = (3 * Math.abs(ahead)) / duration;

  return {
    duration,
    endSpeed: goal === HALFWAY ? 0 : (heading * CRUISE) / crossing,
    from,
    goal,
    // Never so fast that it overshoots; turning round, it brakes first
    speed:
      speed * heading < 0
        ? speed * 0.3
        : heading * Math.min(speed * heading, most),
  };
};

/** Where a course is after so many milliseconds, and how fast it goes. */
export const along = (
  { duration, endSpeed, from, goal, speed }: Course,
  elapsed: number
) => {
  if (elapsed >= duration) {
    return { speed: endSpeed, way: goal };
  }

  const t = Math.max(0, elapsed / duration);
  const [a, b] = [speed * duration, endSpeed * duration];
  // The cubic with these two ends and these two speeds
  const [p, q] = [a + b - 2 * (goal - from), 3 * (goal - from) - 2 * a - b];

  return {
    speed: (3 * p * t * t + 2 * q * t + a) / duration,
    way: clamp(((p * t + q) * t + a) * t + from, 0, 1),
  };
};

/** Clouds in the light of a sky: its three colours, from top to horizon. */
export type SkyLight = readonly [
  colors: readonly [top: string, middle: string, horizon: string],
  darkness: number,
];

const paintBank = (
  canvas: HTMLCanvasElement,
  page: Page,
  [[top, middle, horizon], darkness]: SkyLight
) => {
  const { scale } = page;
  const width = sizeOf(page).bank / scale;
  const height = page.height / scale;
  // Clouds are soft: a very wide page needs no more detail than this
  const detail = Math.min(1, 1600 / page.width) * scale;
  canvas.width = Math.round(width * detail);
  canvas.height = Math.round(height * detail);
  const c = canvas.getContext("2d");

  if (!c) {
    return;
  }

  c.scale(detail, detail);
  const white = 0.82 - 0.66 * darkness;
  const lit = mixHex(horizon, "#ffffff", white);
  const body = mixHex(middle, "#ffffff", white * 0.86);
  const shade = mixHex(mixHex(top, middle, 0.62), "#ffffff", white * 0.6);
  let seed = 0;

  const puff = (x: number, y: number) => {
    seed += 1;
    const r = 84 + 38 * speckle(seed);
    const cx = x + (speckle(seed + 400) - 0.5) * 34;
    const cy = y + (speckle(seed + 800) - 0.5) * 46;
    const glow = c.createLinearGradient(0, cy - r, 0, cy + r);
    glow.addColorStop(0, lit);
    glow.addColorStop(0.42, body);
    glow.addColorStop(1, shade);
    c.fillStyle = glow;
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.fill();
  };

  // A thinner edge, further off
  c.globalAlpha = 0.45;

  for (let y = -40; y < height + 130; y += 96) {
    puff(142 + 70 * speckle(y + 3), y);
    puff(width - 142 - 70 * speckle(y + 5), y);
  }

  c.globalAlpha = 1;
  c.fillStyle = body;
  c.fillRect(MARGIN - 15, 0, width - 2 * (MARGIN - 15), height);

  // Each row in front of the one above it, some billowing out further
  for (let y = -30; y < height + 130; y += 82) {
    const start = 195 + 86 * speckle(y);
    const end = width - 195 - 86 * speckle(y + 7);
    const across = Math.ceil((end - start) / 118);

    for (let i = 0; i <= across; i += 1) {
      puff(start + (i / across) * (end - start), y);
    }
  }
};

/** The clouds on their way across the page */
export interface Voyage {
  /** Sends them on to `goal`: 1 lets the other city out, 0 goes back */
  aim: (goal: Way) => void;
  /** Whether they have reached 0 or 1 */
  arrived: () => boolean;
  end: () => void;
  /** Starts them again from where they are on a page of another size */
  fit: (page: Page) => void;
  from: CityId;
  hides: () => boolean;
  to: CityId;
}

/** Sets the clouds off from one city to the other, inside `layer`. */
export const setSail = (
  layer: HTMLElement,
  {
    colors,
    from,
    page: firstPage,
    to,
  }: {
    /** The skies of the city left and of the one ahead */
    colors: readonly [SkyLight, SkyLight];
    from: CityId;
    page: Page;
    to: CityId;
  }
): Voyage => {
  const direction = directionTo(from, to);
  const left = document.createElement("canvas");
  const ahead = document.createElement("canvas");
  let page = firstPage;
  let course: Course | null = null;
  let moves: Animation[] = [];

  const paint = () => {
    paintBank(left, page, colors[0]);
    paintBank(ahead, page, colors[1]);
    layer.style.width = `${sizeOf(page).bank}px`;
  };

  const now = () =>
    course
      ? along(course, Number(moves[0]?.currentTime ?? 0))
      : {
          speed: CRUISE / clamp(sizeOf(page).path / SPEED, ...CROSSING),
          way: 0,
        };

  const steer = (goal: Way, { speed, way }: ReturnType<typeof now>) => {
    const next = courseTo(goal, { from: way, speed }, page);
    const old = moves;

    const ways = Array.from(
      { length: SAMPLES + 1 },
      (_, i) => along(next, (i / SAMPLES) * next.duration).way
    );

    const timing = { duration: next.duration, fill: "both" } as const;
    course = next;
    moves = [
      layer.animate(
        ways.map((at) => ({
          transform: `translate3d(${bankAt(at, direction, page).left}px, 0, 0)`,
        })),
        timing
      ),
      // One city's light turns into the other's
      ahead.animate(
        ways.map((at) => ({ opacity: smooth(0.25, 0.75, at) })),
        timing
      ),
    ];

    for (const move of old) {
      move.cancel();
    }
  };

  paint();
  layer.replaceChildren(left, ahead);

  return {
    aim: (goal) => {
      if (goal !== course?.goal) {
        steer(goal, now());
      }
    },
    arrived: () =>
      course !== null && course.goal !== HALFWAY && now().way === course.goal,
    end: () => {
      for (const move of moves) {
        move.cancel();
      }

      layer.replaceChildren();
    },
    fit: (next) => {
      const { way } = now();
      page = next;
      paint();
      steer(course?.goal ?? HALFWAY, { speed: 0, way });
    },
    from,
    hides: () => hidesAll(now().way, page),
    to,
  };
};
