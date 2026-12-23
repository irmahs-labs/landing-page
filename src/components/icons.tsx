interface ArtProps {
  className?: string;
  /** Fetched only once it is about to show, as in a window still closed */
  lazy?: boolean;
  /** How big it shows, in pixels: the stylesheet may say otherwise */
  size: number;
  src: string;
}

/** One of Irma's pictures, beside words that say the same */
export const Art = ({ className, lazy, size, src }: ArtProps) => (
  // Already small: next/image would only add a trip to the server
  // oxlint-disable-next-line nextjs/no-img-element
  <img
    alt=""
    className={className}
    draggable={false}
    height={size}
    loading={lazy ? "lazy" : undefined}
    src={src}
    width={size}
  />
);

/** An open eye, for how many are looking at the page; it takes the text's colour */
export const EyeIcon = ({ size = 16 }: { size?: number }) => (
  <svg aria-hidden="true" height={size} viewBox="0 0 24 24" width={size}>
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <path d="M2 12 C 5 6.5, 19 6.5, 22 12 C 19 17.5, 5 17.5, 2 12 Z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  </svg>
);

/** A door with an arrow leaving it, for signing out; it takes the text's colour */
export const SignOutIcon = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" height={size} viewBox="0 0 24 24" width={size}>
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <path d="M14 8 V6 a2 2 0 0 0 -2 -2 H6 a2 2 0 0 0 -2 2 v12 a2 2 0 0 0 2 2 h6 a2 2 0 0 0 2 -2 v-2" />
      <path d="M9 12 H21 M18 9 L21 12 L18 15" />
    </g>
  </svg>
);
