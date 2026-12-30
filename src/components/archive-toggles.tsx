import type { Device, Mode } from "@/lib/archive";
import { useCopy } from "@/lib/language";

const COPY = {
  en: {
    desktop: "Desktop",
    device: "Screen",
    light: "Light mode",
    phone: "Phone",
  },
  fr: {
    desktop: "Ordinateur",
    device: "Écran",
    light: "Mode clair",
    phone: "Téléphone",
  },
};

// Line glyphs on a 24 × 24 grid, drawn in the text's colour
const GLYPHS = {
  dark: ["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
  desktop: ["M3 5h18v11H3z", "M9 20h6M12 16v4"],
  light: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z",
    "M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  ],
  phone: ["M7 2.5h10v19H7z", "M11 18.5h2"],
} as const;

export const Glyph = ({ name }: { name: keyof typeof GLYPHS }) => (
  <svg
    aria-hidden="true"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2.2"
    viewBox="0 0 24 24"
    width="16"
  >
    {GLYPHS[name].map((d) => (
      <path d={d} key={d} />
    ))}
  </svg>
);

/**
 * The light switch the site had before IrmaOS: on is light, the sun in the
 * knob on the left; off is dark, the moon in the knob on the right
 */
export const ModeSwitch = ({
  mode,
  onPick,
}: {
  mode: Mode;
  onPick: (mode: Mode) => void;
}) => {
  const t = useCopy(COPY);
  const on = mode === "light";

  return (
    <button
      aria-checked={on}
      aria-label={t.light}
      className="theme-switch"
      onClick={() => onPick(on ? "dark" : "light")}
      role="switch"
      type="button"
    >
      <span className="theme-switch__knob">
        <span className="icon-swap">
          <span data-off={on ? undefined : ""}>
            <Glyph name="light" />
          </span>
          <span data-off={on ? "" : undefined}>
            <Glyph name="dark" />
          </span>
        </span>
      </span>
    </button>
  );
};

/** Which screen the pictures were taken on */
export const DeviceToggle = ({
  device,
  onPick,
}: {
  device: Device;
  onPick: (device: Device) => void;
}) => {
  const t = useCopy(COPY);

  return (
    <fieldset aria-label={t.device} className="segmented">
      {(["desktop", "phone"] as const).map((option) => (
        <button
          aria-label={t[option]}
          aria-pressed={option === device}
          className="seg archive__device"
          key={option}
          onClick={() => onPick(option)}
          title={t[option]}
          type="button"
        >
          <Glyph name={option} />
        </button>
      ))}
    </fieldset>
  );
};
