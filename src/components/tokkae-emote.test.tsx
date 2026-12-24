import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TokkaeEmote } from "./tokkae-emote";

const shown = (root: HTMLElement) =>
  [...root.querySelectorAll("svg")].findIndex(
    (svg) => !svg.classList.contains("is-off")
  );

afterEach(() => {
  vi.useRealTimers();
});

describe("TokkaeEmote", () => {
  it("loops the singing frames, one at a time", () => {
    vi.useFakeTimers();
    const { container } = render(<TokkaeEmote anim="sing" playing />);
    const seen = new Set<number>();

    for (let i = 0; i < 16; i += 1) {
      expect(container.querySelectorAll("svg:not(.is-off)")).toHaveLength(1);
      seen.add(shown(container));
      act(() => {
        vi.advanceTimersByTime(200);
      });
    }

    expect(seen.size).toBe(container.querySelectorAll("svg").length);
  });

  it("holds her first frame while she is paused", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<TokkaeEmote anim="sing" playing />);
    const first = shown(container);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    rerender(<TokkaeEmote anim="sing" playing={false} />);
    expect(shown(container)).toBe(first);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(shown(container)).toBe(first);
    expect(container.querySelectorAll("svg:not(.is-off)")).toHaveLength(1);
  });
});
