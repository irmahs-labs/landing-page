/** The windows of the desktop, each opened from a shortcut, the dock or the chat button */
export const WINDOW_IDS = [
  "profile",
  "weather",
  "music",
  "calendar",
  "projects",
  "socials",
  "pigeons",
  "chat",
] as const;

export type WindowId = (typeof WINDOW_IDS)[number];

/** Narrower than this, the page is a phone: one window at a time, and the chat */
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
  desktop: ["profile", "weather"],
  phone: ["weather", "profile"],
  tablet: ["profile", "weather"],
};

const without = (open: readonly WindowId[], id: WindowId) =>
  open.filter((other) => other !== id);

/**
 * On a phone the weather and the profile stay put, and the chat opens over
 * whatever is there. Any other window lies over the profile, one at a time.
 */
const layerOf = (id: WindowId): "base" | "over" | "top" => {
  if (id === "chat") {
    return "top";
  }

  return id === "weather" || id === "profile" ? "base" : "over";
};

/** The windows open on a screen once `id` is added */
const withWindow = (
  open: readonly WindowId[],
  id: WindowId,
  screen: Screen
): readonly WindowId[] => {
  if (screen !== "phone" || id === "weather" || id === "chat") {
    return [...open, id];
  }

  return [
    ...open.filter((other) => other !== id && layerOf(other) === "base"),
    id,
  ];
};

/** On a phone, whether another window lies over `id`, so it can't be closed */
const isCovered = (open: readonly WindowId[], id: WindowId, screen: Screen) => {
  if (screen !== "phone" || id === "weather" || id === "chat") {
    return false;
  }

  return open.some(
    (other) =>
      layerOf(other) === "top" ||
      (id === "profile" && layerOf(other) === "over")
  );
};

/** Opens a window, or brings it out if another one covers it; never closes it */
export const openWindow = (
  open: OpenWindows,
  id: WindowId,
  screen: Screen
): OpenWindows => {
  const here = open[screen];

  return here.includes(id) && !isCovered(here, id, screen)
    ? open
    : { ...open, [screen]: withWindow(without(here, id), id, screen) };
};

/**
 * Opens a window, or closes it if it was open. On a phone, asking for a window
 * that another one covers brings it out from under instead.
 */
export const toggleWindow = (
  open: OpenWindows,
  id: WindowId,
  screen: Screen
): OpenWindows => {
  const here = open[screen];

  return {
    ...open,
    [screen]:
      here.includes(id) && !isCovered(here, id, screen)
        ? without(here, id)
        : withWindow(here, id, screen),
  };
};
