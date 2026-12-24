import type { MoodId } from "@/lib/moods";

/**
 * How Tokkae moves in 3D: where every part of her is at a moment of a song.
 * Only numbers, so none of it needs a screen. Angles are in radians, and she
 * keeps time at two beats a second.
 */

export interface Pose {
  /** Taller and thinner, or below 0 squashed */
  breath: number;
  /** Eyebrows: above 0 angry, below 0 sad, none at 0 */
  brow: number;
  eyes: "open" | "shut" | "smile";
  /** Off the floor */
  hop: number;
  /** The whole body, to the side */
  lean: number;
  /** The free arm, out from the body and up */
  left: number;
  /** The free arm, forward */
  leftForward: number;
  /** The head, down */
  nod: number;
  /** The arm at the mic, out from the body and up */
  right: number;
  /** The arm at the mic, forward */
  rightForward: number;
  /** The head, to the side */
  tilt: number;
  /** The head, round towards the mic */
  turn: number;
}

/** At the mic, one hand on its stand */
export const REST: Pose = {
  breath: 0,
  brow: 0,
  eyes: "open",
  hop: 0,
  lean: 0,
  left: 0.35,
  leftForward: 0,
  nod: 0,
  right: 1.05,
  rightForward: 0.5,
  tilt: 0,
  turn: 0.12,
};

/** A wave that comes round every `seconds` */
const wave = (t: number, seconds: number) =>
  Math.sin((t / seconds) * Math.PI * 2);

/** One bounce every `seconds`: 0 on the floor, 1 at the top */
const bounce = (t: number, seconds: number) =>
  Math.abs(Math.sin((t / seconds) * Math.PI));

/** Where t is in a loop of so many seconds, from 0 to 1 */
export const loopAt = (t: number, seconds: number) => (t / seconds) % 1;

/** From 0 to 1 as n goes from a to b, gently at both ends */
export const smooth = (a: number, b: number, n: number) => {
  const x = Math.min(1, Math.max(0, (n - a) / (b - a)));

  return x * x * (3 - 2 * x);
};

/** Up at `from` and down again at `to`, a tenth of a loop each way */
const between = (at: number, from: number, to: number) =>
  smooth(from, from + 0.1, at) - smooth(to, to + 0.1, at);

/** When the lightning strikes, in its loop */
export const STRIKES_AT = 0.5;
export const STORM_SECONDS = 2;

const MOTIONS: Record<MoodId, (t: number) => Partial<Pose>> = {
  // Shaking, then a stamp of the foot, and the lightning with it
  angry: (t) => {
    const at = loopAt(t, STORM_SECONDS);
    const up = between(at, 0.2, STRIKES_AT - 0.1);
    const struck = between(at, STRIKES_AT - 0.05, 0.62);

    return {
      breath: bounce(t, 0.5) * 0.02 - struck * 0.09,
      brow: 1.1,
      hop: up * 0.24,
      lean: wave(t, 0.17) * 0.018 - up * 0.1,
      left: 1.5 + wave(t, 0.5) * 0.2 + up * 0.7 - struck * 0.7,
      leftForward: 0.35,
      nod: 0.06 + struck * 0.16 - up * 0.14,
      tilt: wave(t, 0.21) * 0.03 + struck * wave(t, 0.16) * 0.06,
    };
  },

  // A nod on every beat, then a long note with her arm in the air
  default: (t) => {
    const long = between(loopAt(t, 4), 0.5, 0.85);

    return {
      breath: wave(t, 1) * 0.014,
      eyes: long > 0.5 ? "smile" : "open",
      left: 0.45 + wave(t, 2) * 0.12 + long * 1.6,
      nod: bounce(t, 1) * 0.12 * (1 - long) - long * 0.24,
      tilt: wave(t, 4) * 0.08,
    };
  },

  // From one foot to the other, and every other bar two jumps for joy
  happy: (t) => {
    const jumping = between(loopAt(t, 4), 0.48, 0.88);
    const step = bounce(t, 0.5) * 0.09;

    return {
      breath: wave(t, 0.5) * 0.02,
      eyes: "smile",
      hop: step + (bounce(t, 1) * 0.42 - step) * jumping,
      lean: wave(t, 1) * 0.12 * (1 - jumping),
      left: 1.25 + wave(t, 1) * 0.75 * (1 - jumping) + jumping * 0.8,
      nod: -0.06 - jumping * 0.08,
      right: 1.05 + jumping * 0.4,
      tilt: wave(t, 1) * 0.12,
    };
  },

  // Swaying, a hand on her heart
  love: (t) => ({
    breath: wave(t, 2) * 0.014,
    eyes: loopAt(t, 4) < 0.7 ? "smile" : "open",
    lean: wave(t, 4) * 0.07,
    left: -0.62,
    leftForward: 1.05 + wave(t, 1) * 0.04,
    nod: -0.03,
    tilt: wave(t, 4) * 0.15,
  }),

  // Head low; two sniffs, and a sob
  sad: (t) => {
    const sob = between(loopAt(t, 4), 0.55, 0.82);

    return {
      breath: (1 - sob) * bounce(t, 0.5) * 0.02 - 0.015,
      brow: -1,
      eyes: sob > 0.5 ? "shut" : "open",
      left: 0.2 + sob * 0.5,
      nod: 0.23 - sob * 0.2,
      right: 0.9,
      tilt: sob * wave(t, 0.25) * 0.05 - 0.06,
    };
  },
};

export const poseAt = (mood: MoodId, t: number): Pose => ({
  ...REST,
  ...MOTIONS[mood](t),
});

/** How long a click's jump takes, in seconds */
export const JUMP_SECONDS = 1.15;

/** The part of the jump at which the confetti goes up */
export const THROWS_AT = 0.3;

/** The jump of a click: down on her knees, up with both arms, and a landing */
export const jumpAt = (n: number): Pose => {
  const air = Math.min(1, Math.max(0, (n - 0.16) / 0.6));
  const up = 4 * air * (1 - air);
  const crouch = between(n, -0.02, 0.1) + between(n, 0.74, 0.84);
  const arms = smooth(0.1, 0.32, n) - smooth(0.74, 0.96, n);

  return {
    ...REST,
    breath: up * 0.06 - crouch * 0.12,
    eyes: "smile",
    hop: up * 0.72,
    left: 0.35 + arms * 2.05,
    nod: -arms * 0.14,
    right: 0.35 + arms * 2.05,
    rightForward: 0.15,
    turn: 0,
  };
};

/** Between two poses: a at 0, b at 1 */
export const blend = (a: Pose, b: Pose, n: number): Pose => {
  const mix = (key: Exclude<keyof Pose, "eyes">) =>
    a[key] + (b[key] - a[key]) * n;

  return {
    breath: mix("breath"),
    brow: mix("brow"),
    eyes: n < 0.5 ? a.eyes : b.eyes,
    hop: mix("hop"),
    lean: mix("lean"),
    left: mix("left"),
    leftForward: mix("leftForward"),
    nod: mix("nod"),
    right: mix("right"),
    rightForward: mix("rightForward"),
    tilt: mix("tilt"),
    turn: mix("turn"),
  };
};
