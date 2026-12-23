import type { Pigeon } from "@/lib/pigeons";

import { Art } from "./icons";

/** A pigeon's picture, or the outline all of them share before it is caught */
export const PigeonArt = ({
  lazy,
  pigeon,
  size,
}: {
  lazy?: boolean;
  pigeon: Pigeon | null;
  size: number;
}) => (
  <Art
    className="pigeon-art"
    lazy={lazy}
    size={size}
    src={`/pigeons/${pigeon?.id ?? "unknown"}.webp`}
  />
);
