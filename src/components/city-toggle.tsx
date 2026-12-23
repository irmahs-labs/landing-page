import type { CityId } from "@/lib/cities";
import { useCopy } from "@/lib/language";

import { RumdoulIcon, ParisIcon } from "./icons";

const OPTIONS = [
  { icon: <ParisIcon />, id: "paris", label: "Paris" },
  { icon: <RumdoulIcon size={24} />, id: "phnom-penh", label: "Phnom Penh" },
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
      {OPTIONS.map(({ icon, id, label }) => (
        <button
          aria-pressed={id === current}
          className="seg"
          key={id}
          onClick={() => onPick(id)}
          type="button"
        >
          {icon}
          <span className="seg__name">{label}</span>
        </button>
      ))}
    </fieldset>
  );
};
