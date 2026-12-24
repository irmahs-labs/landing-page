import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { motion } from "@/test/setup";

import { Birthday } from "./birthday";

const THE_DAY = new Date(2027, 0, 2, 10);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Birthday", () => {
  it("wishes Irma a happy birthday, then goes by itself", () => {
    render(<Birthday now={THE_DAY} />);
    expect(screen.getByRole("status").textContent).toContain(
      "Happy birthday to Irma!"
    );

    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("keeps the wish and drops the confetti with reduced motion", () => {
    const drawn = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    motion.reduced = true;
    render(<Birthday now={THE_DAY} />);
    expect(screen.getByRole("status").textContent).toContain("Irma");
    expect(drawn).not.toHaveBeenCalled();
  });

  it("is quiet on any other day, and before the time is known", () => {
    const { rerender } = render(<Birthday now={null} />);
    expect(screen.getByRole("status").textContent).toBe("");
    rerender(<Birthday now={new Date(2027, 0, 3, 10)} />);
    expect(screen.getByRole("status").textContent).toBe("");
    expect(document.querySelector("canvas")).toBeNull();
  });
});
