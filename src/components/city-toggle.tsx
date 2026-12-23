import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { useCopy } from "@/lib/language";

import { Art } from "./icons";

const OPTIONS = [
  { icon: "/icons/lys.webp", id: "paris" },
  { icon: "/icons/rumdoul.webp", id: "phnom-penh" },
] as const;

const COPY = { en: { label: "City" }, fr: { label: "Ville" } };

interface CityToggleProps {
  current: CityId;
  onPick: (id: CityId) => void;
}

export const CityToggle = ({ current, onPick }: CityToggleProps) => {
  const t = useCopy(COPY);

  return (
    <fieldset aria-label={t.label} className="segmented">
      {OPTIONS.map(({ icon, id }) => (
        <button
          aria-pressed={id === current}
          className="seg"
          key={id}
          onClick={() => onPick(id)}
          type="button"
        >
          <Art size={24} src={icon} />
          <span className="seg__name">{CITIES[id].name}</span>
        </button>
      ))}
    </fieldset>
  );
};
