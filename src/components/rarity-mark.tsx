import { useCopy } from "@/lib/language";
import type { Language } from "@/lib/language";
import { RARITIES } from "@/lib/pigeons";
import type { Rarity } from "@/lib/pigeons";

export const RARITY_NAMES = {
  en: {
    common: "Common",
    epic: "Epic",
    legendary: "Legendary",
    rare: "Rare",
    uncommon: "Uncommon",
  },
  fr: {
    common: "Commun",
    epic: "Épique",
    legendary: "Légendaire",
    rare: "Rare",
    uncommon: "Peu commun",
  },
} satisfies Record<Language, Record<Rarity, string>>;

/**
 * One gem for a common pigeon, up to five for the legendary one, in the colour
 * of the `data-rarity` they are in
 */
export const Gems = ({ rarity }: { rarity: Rarity }) => (
  <span aria-hidden="true" className="gems">
    {RARITIES.slice(0, RARITIES.indexOf(rarity) + 1).map((step) => (
      <i key={step} />
    ))}
  </span>
);

/** The gems, and the word for them */
export const RarityMark = ({ rarity }: { rarity: Rarity }) => {
  const names = useCopy(RARITY_NAMES);

  return (
    <span className="rarity">
      <Gems rarity={rarity} />
      {names[rarity]}
    </span>
  );
};
