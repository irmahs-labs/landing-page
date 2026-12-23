import { useSyncExternalStore } from "react";

import { PHONE, ROOMY } from "@/lib/windows";
import type { Screen } from "@/lib/windows";

const subscribe = (onChange: () => void) => {
  const queries = [PHONE, ROOMY].map((query) => window.matchMedia(query));

  for (const query of queries) {
    query.addEventListener("change", onChange);
  }

  return () => {
    for (const query of queries) {
      query.removeEventListener("change", onChange);
    }
  };
};

const screenNow = (): Screen => {
  if (window.matchMedia(PHONE).matches) {
    return "phone";
  }

  return window.matchMedia(ROOMY).matches ? "desktop" : "tablet";
};

/** The kind of screen the page is on; a desktop while rendering on the server */
export const useScreen = () =>
  useSyncExternalStore(subscribe, screenNow, (): Screen => "desktop");
