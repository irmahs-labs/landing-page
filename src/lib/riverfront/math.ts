export const TAU = Math.PI * 2;

/** The scene is drawn on Irma's own canvas, then scaled to the screen. */
export const SCENE = { height: 941, width: 1672 } as const;

export const clamp = (value: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, value));

/** `value` brought back between 0 and `size`, from either side. */
export const wrap = (value: number, size: number) =>
  ((value % size) + size) % size;

/** 0 before `from`, 1 after `to`, and an easy curve between. */
export const smooth = (from: number, to: number, value: number) => {
  const u = clamp((value - from) / (to - from));

  return u * u * (3 - 2 * u);
};

/** The item at `index`, going round the list when it runs past the end. */
export const pick = <T>(list: readonly T[], index: number): T => {
  const item = list[wrap(Math.floor(index), list.length)];

  if (item === undefined) {
    throw new RangeError("Nothing to pick from");
  }

  return item;
};

/** A number from 0 to 1 that is always the same for `seed`. */
export const speckle = (seed: number) =>
  wrap(Math.sin(seed * 12.9898 + 4.137) * 43_758.5453, 1);

const channels = (hex: string) =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

/** Two "#rrggbb" colours mixed: 0 is all `from`, 1 all `to`. */
export const mixHex = (from: string, to: string, share: number) => {
  const end = channels(to);

  const mixed = channels(from).map((value, i) =>
    Math.round(value + ((end[i] ?? value) - value) * share)
      .toString(16)
      .padStart(2, "0")
  );

  return `#${mixed.join("")}`;
};
