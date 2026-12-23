/** Eighths of a turn from the north, clockwise */
const POINTS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

/** Pointed at both ends like a compass star's, rounded like a petal */
const LONG = "M0 -1.8 C3.5 -4.6 2.9 -8.2 0 -11.4 C-2.9 -8.2 -3.5 -4.6 0 -1.8 Z";
const SHORT = "M0 -2.6 C2.6 -4.4 2.2 -6.5 0 -8.6 C-2.2 -6.5 -2.6 -4.4 0 -2.6 Z";

/**
 * A compass in flower: long petals for the four cardinal points, short ones
 * between, and the one the wind comes from lit. None is when the air is still.
 */
export const WindFlower = ({ from }: { from: number | null }) => (
  <svg
    aria-hidden="true"
    className="wind-flower"
    viewBox="-11.6 -11.6 23.2 23.2"
  >
    {/* The lit petal last, over its neighbours */}
    {POINTS.toSorted((a, b) => Number(a === from) - Number(b === from)).map(
      (point) => (
        <path
          className={point === from ? "is-lit" : undefined}
          d={point % 2 === 0 || point === from ? LONG : SHORT}
          key={point}
          transform={`rotate(${point * 45})`}
        />
      )
    )}
  </svg>
);
