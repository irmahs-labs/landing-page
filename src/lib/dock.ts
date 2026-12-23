/** How big the icon under the cursor gets */
const ZOOM = 1.75;

/** How far from the cursor, in pixels, the icons still swell */
const REACH = 165;

export interface Swell {
  /** The icon's size, 1 at rest */
  scale: number;
  /** How far it is pushed along the dock, in pixels */
  shift: number;
}

/**
 * How an icon swells when its middle rests `distance` pixels to the right of
 * the cursor. The dock stretches around the cursor as much as its icons grow,
 * so none overlap and the one pointed at stays under the cursor.
 * `amount` goes from 0, a dock at rest, to 1.
 */
export const swellAt = (distance: number, amount: number): Swell => {
  const near = Math.max(-REACH, Math.min(REACH, distance));
  const growth = (ZOOM - 1) * amount;
  const turn = (Math.PI * near) / REACH;

  return {
    scale: 1 + (growth * (1 + Math.cos(turn))) / 2,
    // All the growth between the cursor and the icon
    shift: (growth * (near + (REACH / Math.PI) * Math.sin(turn))) / 2,
  };
};
