import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { STORY } from "@/lib/pixel-songs";

import { TokkaeEmote } from "./tokkae-emote";

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

afterEach(() => {
  vi.useRealTimers();
});

describe("TokkaeEmote", () => {
  it("plays a mood's story and comes back to its start", () => {
    vi.useFakeTimers();
    const { container } = render(<TokkaeEmote mood="sad" playing />);
    const first = container.innerHTML;
    wait(1000);
    expect(container.innerHTML).not.toBe(first);
    wait(STORY * 200 - 1000);
    expect(container.innerHTML).toBe(first);
  });

  it("holds the picture while she is paused", () => {
    vi.useFakeTimers();

    const { container, rerender } = render(
      <TokkaeEmote mood="happy" playing />
    );

    wait(1600);
    const held = container.innerHTML;
    rerender(<TokkaeEmote mood="happy" playing={false} />);
    wait(2000);
    expect(container.innerHTML).toBe(held);
  });
});
