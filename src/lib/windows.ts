/** The windows of the desktop, each opened from a shortcut or the dock */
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

/**
 * What is open, on a desktop and on a phone. Both are kept, and the
 * stylesheet shows the one the screen calls for, so the server can draw the
 * page without knowing which it is.
 */
export interface OpenWindows {
  desktop: readonly WindowId[];
  phone: readonly WindowId[];
}

export const AT_FIRST: OpenWindows = {
  desktop: ["profile", "weather", "music"],
  phone: ["weather", "profile"],
};

const without = (open: readonly WindowId[], id: WindowId) =>
  open.filter((other) => other !== id);

/**
 * Opens a window, or closes it if it was open. On a phone the weather is a
 * card that stays put, and any other window takes the place of the last.
 */
export const toggleWindow = (
  open: OpenWindows,
  id: WindowId,
  phone: boolean
): OpenWindows => {
  if (!phone) {
    return {
      ...open,
      desktop: open.desktop.includes(id)
        ? without(open.desktop, id)
        : [...open.desktop, id],
    };
  }

  if (open.phone.includes(id)) {
    return { ...open, phone: without(open.phone, id) };
  }

  return {
    ...open,
    phone:
      id === "weather"
        ? [...open.phone, id]
        : [...open.phone.filter((other) => other === "weather"), id],
  };
};
