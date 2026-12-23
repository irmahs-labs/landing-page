/** The windows of the desktop, each opened from a shortcut, the dock or the chat button */
export const WINDOW_IDS = [
  "profile",
  "weather",
  "music",
  "calendar",
  "projects",
  "socials",
  "chat",
] as const;

export type WindowId = (typeof WINDOW_IDS)[number];

/** Narrower than this, the page is a phone: one window at a time */
export const PHONE = "(max-width: 759px)";

/** Wide enough for three columns of windows, none over another */
export const ROOMY = "(min-width: 1200px)";

export type Screen = "desktop" | "phone" | "tablet";

/**
 * What is open on each kind of screen. All three are kept, and the
 * stylesheet shows the one the screen calls for, so the server can draw the
 * page without knowing which it is.
 */
export type OpenWindows = Record<Screen, readonly WindowId[]>;

export const AT_FIRST: OpenWindows = {
  desktop: ["profile", "weather", "music", "calendar"],
  phone: ["weather", "profile"],
  tablet: ["profile", "weather", "music"],
};

const without = (open: readonly WindowId[], id: WindowId) =>
  open.filter((other) => other !== id);

/** The windows open on a screen once `id` is added */
const withWindow = (
  open: readonly WindowId[],
  id: WindowId,
  screen: Screen
): readonly WindowId[] =>
  screen === "phone" && id !== "weather"
    ? [...open.filter((other) => other === "weather"), id]
    : [...open, id];

/**
 * Opens a window, or closes it if it was open. On a phone the weather is a
 * card that stays put, and any other window takes the place of the last.
 */
export const toggleWindow = (
  open: OpenWindows,
  id: WindowId,
  screen: Screen
): OpenWindows => {
  const here = open[screen];

  return {
    ...open,
    [screen]: here.includes(id)
      ? without(here, id)
      : withWindow(here, id, screen),
  };
};
