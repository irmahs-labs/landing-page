import { useCopy } from "@/lib/language";
import { PER_DAY } from "@/lib/pigeon-collection";

const COPY = {
  en: {
    left: (n: number) =>
      n === 0 ? "None left to catch today" : `${n} left to catch today`,
  },
  fr: {
    left: (n: number) =>
      n === 0
        ? "Plus aucun à attraper aujourd’hui"
        : `Encore ${n} à attraper aujourd’hui`,
  },
};

const NTH = Array.from({ length: PER_DAY }, (_, i) => i + 1);

/** A small pigeon for each one the day allows, lit while it can be caught */
export const TodaysCatches = ({ left }: { left: number }) => {
  const said = useCopy(COPY).left(left);

  return (
    <span className="todays-catches" title={said}>
      {NTH.map((nth) => (
        <i aria-hidden="true" data-lit={nth <= left} key={nth} />
      ))}
      <span className="sr-only">{said}</span>
    </span>
  );
};
