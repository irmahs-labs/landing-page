import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PHONE } from "@/lib/windows";

import { useMagnify } from "./use-magnify";

const Dock = () => {
  const ref = useMagnify();

  return (
    <nav aria-label="Dock" ref={ref}>
      <a href="#one">One</a>
    </nav>
  );
};

/** Answers yes to these media queries only */
const matching = (...queries: string[]) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: queries.includes(query),
  }));
};

const zoom = () =>
  Number(screen.getByRole("link").style.getPropertyValue("--zoom") || 1);

const move = (pointerType: string) => {
  fireEvent(
    screen.getByRole("navigation"),
    new PointerEvent("pointermove", { bubbles: true, clientX: 0, pointerType })
  );
  act(() => vi.advanceTimersByTime(1000));
};

beforeEach(() => {
  vi.useFakeTimers();
  matching();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useMagnify", () => {
  it("swells under a mouse, and settles once it leaves", () => {
    render(<Dock />);
    move("mouse");
    expect(zoom()).toBeGreaterThan(1.5);

    fireEvent.pointerLeave(screen.getByRole("navigation"));
    act(() => vi.advanceTimersByTime(1000));
    expect(zoom()).toBe(1);
  });

  it("stays still under a finger", () => {
    render(<Dock />);
    move("touch");
    expect(zoom()).toBe(1);
  });

  it("stays still on a phone's screen, and with reduced motion", () => {
    render(<Dock />);

    for (const query of [PHONE, "(prefers-reduced-motion: reduce)"]) {
      matching(query);
      move("mouse");
      expect(zoom()).toBe(1);
    }
  });
});
