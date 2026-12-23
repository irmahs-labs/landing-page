import type { Pigeon } from "@/lib/pigeons";

/** A pigeon's picture, or the outline all of them share before it is caught */
export const PigeonArt = ({
  pigeon,
  size,
}: {
  pigeon: Pigeon | null;
  size: number;
}) => (
  // Already small, and only a few at once: no trip through next/image
  // oxlint-disable-next-line next/no-img-element
  <img
    alt=""
    className="pigeon-art"
    decoding="async"
    height={size}
    src={`/pigeons/${pigeon?.id ?? "unknown"}.webp`}
    width={size}
  />
);
