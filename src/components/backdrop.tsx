import type { CSSProperties } from "react";

import type { SkyPhase } from "@/lib/sky";

/** Which sky the hour calls for */
const skyOf = (phase: SkyPhase | null) => {
  if (phase && phase.twilight > 0.3) {
    return "dusk";
  }

  return phase && !phase.isDay ? "night" : "day";
};

/**
 * What the glass frosts: a soft sky at the city's own hour, over a river.
 * On the desktop, the painted riverfront covers it once it has loaded.
 */
export const Backdrop = ({
  phase,
  rainy,
}: {
  phase: SkyPhase | null;
  rainy: boolean;
}) => (
  <div
    aria-hidden="true"
    className="backdrop"
    data-rainy={rainy || undefined}
    data-sky={skyOf(phase)}
    // SAFETY: CSSProperties has no index signature for custom properties
    style={{ "--arc": phase?.prog ?? 0.5 } as CSSProperties}
  >
    <span className="backdrop__light" />
    <span className="backdrop__hills" />
    <span className="backdrop__river" />
  </div>
);
