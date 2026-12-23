"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { useCopy } from "@/lib/language";
import { PHONE } from "@/lib/windows";

const COPY = {
  en: {
    close: (name: string) => `Close ${name}`,
    enlarge: (name: string) => `Enlarge ${name}`,
    minimise: (name: string) => `Minimise ${name}`,
  },
  fr: {
    close: (name: string) => `Fermer ${name}`,
    enlarge: (name: string) => `Agrandir ${name}`,
    minimise: (name: string) => `Réduire ${name}`,
  },
};

/** How the desktop holds a window: which screens it is open on, and how to put it away */
export interface WindowFrame {
  desktop: boolean;
  onHide: () => void;
  phone: boolean;
  tablet: boolean;
}

interface WindowProps {
  children: ReactNode;
  /** Extra classes for this window's size and body layout */
  className?: string;
  /** Set by the desktop; without it the window is always there and has no buttons */
  frame?: WindowFrame;
  label: string;
  /** Small text before the buttons, such as an item count */
  meta?: ReactNode;
  title: ReactNode;
}

// Pressing a window, to drag or resize it, lifts it above the others
let topLayer = 1;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/**
 * A pane of frosted glass: a title bar with its name on the left and three
 * buttons on the right, over its body. On bigger screens it can be dragged by
 * its title bar. The green button makes it bigger, or its own size again; the
 * yellow one puts it away as it stands; the red one also sends it back to its
 * place and size.
 */
export const Window = ({
  children,
  className,
  frame,
  label,
  meta,
  title,
}: WindowProps) => {
  const t = useCopy(COPY);
  const ref = useRef<HTMLElement>(null);
  // How far the window has been dragged from its place in the layout
  const offset = useRef({ x: 0, y: 0 });
  const [big, setBig] = useState(false);

  // A native listener, so pressing anywhere in the window counts, its
  // resize corner included
  useEffect(() => {
    const el = ref.current;

    if (!el) {
      return;
    }

    const raise = () => {
      topLayer += 1;
      el.style.zIndex = String(topLayer);
    };

    el.addEventListener("pointerdown", raise);

    return () => el.removeEventListener("pointerdown", raise);
  }, []);

  // A window just opened comes to the front
  const onDesktop = Boolean(frame?.desktop);
  const onTablet = Boolean(frame?.tablet);

  useEffect(() => {
    if ((onDesktop || onTablet) && ref.current) {
      topLayer += 1;
      ref.current.style.zIndex = String(topLayer);
    }
  }, [onDesktop, onTablet]);

  const hide = () => frame?.onHide();

  const close = () => {
    offset.current = { x: 0, y: 0 };
    ref.current?.style.removeProperty("translate");
    setBig(false);
    hide();
  };

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    // Phones scroll the page with the title bar instead
    const phone = window.matchMedia(PHONE).matches;

    // SAFETY: a pointer event's target is always an element
    if ((e.target as Element).closest("button")) {
      return;
    }

    if (!el || phone || e.button !== 0) {
      return;
    }

    e.preventDefault();
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");

    const rect = el.getBoundingClientRect();

    // Where the window would sit undragged, and where the grab started
    const home = {
      left: rect.left - offset.current.x,
      top: rect.top - offset.current.y,
    };

    // Between the top bar and the dock, so it can always be grabbed again
    const top = el.offsetParent?.getBoundingClientRect().top ?? 0;

    const bottom =
      document.querySelector(".dock")?.getBoundingClientRect().top ??
      window.innerHeight;

    const grab = {
      x: e.clientX - offset.current.x,
      y: e.clientY - offset.current.y,
    };

    const move = (ev: PointerEvent) => {
      const x = clamp(
        ev.clientX - grab.x,
        80 - rect.width - home.left,
        window.innerWidth - 80 - home.left
      );

      const y = clamp(
        ev.clientY - grab.y,
        top - home.top,
        bottom - bar.offsetHeight - home.top
      );

      offset.current = { x, y };
      el.style.translate = `${x}px ${y}px`;
    };

    const end = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", end);
      bar.removeEventListener("pointercancel", end);
      el.classList.remove("is-dragging");
    };

    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
  };

  return (
    <section
      aria-label={label}
      className={className ? `window ${className}` : "window"}
      data-big={big || undefined}
      data-desktop={frame ? frame.desktop : undefined}
      data-phone={frame ? frame.phone : undefined}
      data-tablet={frame ? frame.tablet : undefined}
      ref={ref}
    >
      <div className="titlebar" onPointerDown={startDrag}>
        <span className="titlebar-text">{title}</span>
        <span className="titlebar-end">
          {meta && <span className="titlebar-meta">{meta}</span>}
          {frame ? (
            <span className="win-buttons">
              <button
                aria-label={t.enlarge(label)}
                aria-pressed={big}
                className="win-button win-button--grow"
                onClick={() => setBig((was) => !was)}
                type="button"
              />
              <button
                aria-label={t.minimise(label)}
                className="win-button win-button--hide"
                onClick={hide}
                type="button"
              />
              <button
                aria-label={t.close(label)}
                className="win-button win-button--close"
                onClick={close}
                type="button"
              />
            </span>
          ) : null}
        </span>
      </div>
      <div className="window-body">{children}</div>
    </section>
  );
};
