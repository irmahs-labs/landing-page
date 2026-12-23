import { useEffect, useRef } from "react";

import { swellAt } from "@/lib/dock";
import { PHONE } from "@/lib/windows";

const STILL = "(prefers-reduced-motion: reduce)";

/** How long the dock takes to swell or settle, roughly, in milliseconds */
const EASE = 80;

/** How closely it follows the mouse, which moves in jumps */
const FOLLOW = 40;

/** Swells the icons of a dock around a mouse, as a Mac's does */
const magnify = (dock: HTMLElement) => {
  let frame = 0;
  let last = 0;
  let amount = 0;
  let target = 0;
  let cursor = 0;
  let mouse = 0;
  let items: { el: HTMLElement; middle: number }[] = [];

  /** Where everything sits at rest, which the swelling doesn't change */
  const measure = () => {
    items = [...dock.children].flatMap((el) =>
      el instanceof HTMLElement
        ? [{ el, middle: el.offsetLeft + el.offsetWidth / 2 }]
        : []
    );
  };

  const draw = () => {
    for (const { el, middle } of items) {
      const { scale, shift } = swellAt(middle - cursor, amount);
      el.style.setProperty("--zoom", scale.toFixed(4));
      el.style.setProperty("--slide", `${shift.toFixed(2)}px`);
    }

    // The glass reaches as far as its icons do
    const start = swellAt(-cursor, amount).shift;
    const end = swellAt(dock.clientWidth - cursor, amount).shift;
    dock.style.setProperty("--reach-left", `${(-start).toFixed(2)}px`);
    dock.style.setProperty("--reach-right", `${end.toFixed(2)}px`);
  };

  const tick = (time: number) => {
    const passed = Math.min(50, time - last);
    last = time;
    amount += (target - amount) * (1 - Math.exp(-passed / EASE));
    cursor += (mouse - cursor) * (1 - Math.exp(-passed / FOLLOW));

    if (Math.abs(target - amount) < 0.002) {
      amount = target;
    }

    if (Math.abs(mouse - cursor) < 0.2) {
      cursor = mouse;
    }

    draw();
    frame =
      amount === target && cursor === mouse ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame === 0) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const follow = (e: PointerEvent) => {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia(PHONE).matches ||
      window.matchMedia(STILL).matches
    ) {
      return;
    }

    mouse = e.clientX - dock.getBoundingClientRect().left - dock.clientLeft;

    if (target === 0) {
      measure();
      target = 1;
      // It swells where the mouse comes in
      cursor = amount === 0 ? mouse : cursor;
    }

    wake();
  };

  const settle = () => {
    if (target === 1) {
      target = 0;
      wake();
    }
  };

  dock.addEventListener("pointermove", follow);
  dock.addEventListener("pointerleave", settle);

  return () => {
    cancelAnimationFrame(frame);
    dock.removeEventListener("pointermove", follow);
    dock.removeEventListener("pointerleave", settle);
  };
};

/** Give the ref to a dock whose children are its icons */
export const useMagnify = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => (ref.current ? magnify(ref.current) : undefined), []);

  return ref;
};
