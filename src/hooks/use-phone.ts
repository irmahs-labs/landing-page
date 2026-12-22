import { useSyncExternalStore } from "react";

import { PHONE } from "@/lib/windows";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
};

/** Whether the screen is a phone's; false while rendering on the server */
export const usePhone = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false
  );
