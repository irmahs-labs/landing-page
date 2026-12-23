import { useLanguage } from "@/lib/language";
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
} as const;

/** One gem for a common pigeon, up to five for the legendary one */
export const Gems = ({ rarity }: { rarity: Rarity }) => (
  <span aria-hidden="true" className="gems" data-rarity={rarity}>
    {RARITIES.slice(0, RARITIES.indexOf(rarity) + 1).map((step) => (
      <i key={step} />
    ))}
  </span>
);

/** The gems, and the word for them */
export const RarityMark = ({ rarity }: { rarity: Rarity }) => {
  const names = RARITY_NAMES[useLanguage()];

  return (
    <span className="rarity" data-rarity={rarity}>
      <Gems rarity={rarity} />
      {names[rarity]}
    </span>
  );
};
