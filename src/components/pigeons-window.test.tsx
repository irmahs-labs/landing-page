import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readCollection } from "@/lib/pigeon-collection";
import { PIGEONS } from "@/lib/pigeons";

import { CatchCard } from "./catch-card";
import { PigeonsWindow } from "./pigeons-window";

const CAUGHT = readCollection(
  "blue-bar 1797900000000 paris 3,white 1797990000000 phnom-penh 1"
);

const onPick = vi.fn();

const show = (collection = CAUGHT, picked: string | null = null) =>
  render(
    <PigeonsWindow
      collection={collection}
      left={1}
      onPick={onPick}
      picked={picked}
    />
  );

/** Held by the desktop: open there, or closed everywhere */
const windowOn = (desktop: boolean) => (
  <PigeonsWindow
    collection={CAUGHT}
    frame={{ desktop, onHide: vi.fn(), phone: false, tablet: false }}
    left={1}
    onPick={onPick}
    picked={null}
  />
);

describe("PigeonsWindow", () => {
  it("shows every pigeon, and gives away no name before it is caught", () => {
    show();
    const board = screen.getByRole("list");
    expect(within(board).getAllByRole("button")).toHaveLength(PIGEONS.length);
    expect(
      within(board).getByRole("button", {
        name: "Blue bar, common, caught 3 times",
      })
    ).toBeTruthy();
    expect(within(board).queryByRole("button", { name: /brown/iu })).toBeNull();
    expect(screen.getByText("2 of 145 found")).toBeTruthy();
    expect(screen.getByText("1 left to catch today")).toBeTruthy();
  });

  it("opens on the newest, with the city it was caught in", () => {
    const { container } = show();
    const card = container.querySelector<HTMLElement>(".postcard");
    expect(card?.dataset.city).toBe("phnom-penh");
    expect(card?.textContent).toContain("White");
    expect(card?.textContent).toContain("Legendary");
  });

  it("shows the one picked, and how often it was caught", () => {
    const { container } = show(CAUGHT, "blue-bar");
    const card = container.querySelector(".postcard");
    expect(card?.textContent).toContain("Blue bar");
    expect(card?.textContent).toContain("caught 3 times");
    fireEvent.click(screen.getByRole("button", { name: "White, legendary" }));
    expect(onPick).toHaveBeenCalledExactlyOnceWith("white");
  });

  it("builds its board the first time it opens, and keeps it once closed", () => {
    const { container, rerender } = render(windowOn(false));
    const board = () => container.querySelector(".flock");
    expect(board()).toBeNull();
    rerender(windowOn(true));
    const built = board();
    expect(built).not.toBeNull();
    rerender(windowOn(false));
    expect(board()).toBe(built);
  });

  it("says where to look while there are none", () => {
    show(readCollection(null));
    expect(screen.getByText("They like the riverside.")).toBeTruthy();
  });
});

describe("CatchCard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("goes by itself, but not while it is pointed at", () => {
    const [pigeon] = PIGEONS;
    const onDone = vi.fn();

    if (!pigeon) {
      throw new Error("No pigeons");
    }

    render(
      <CatchCard
        caught={{ left: 1, pigeon, times: 1 }}
        onDone={onDone}
        onOpen={vi.fn()}
      />
    );

    const card = screen.getByRole("button");
    expect(card.textContent).toContain("New!");
    fireEvent.pointerEnter(card);
    act(() => vi.advanceTimersByTime(20_000));
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.pointerLeave(card);
    act(() => vi.advanceTimersByTime(5000));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("adds one to the count of a pigeon caught before", () => {
    const [pigeon = null] = PIGEONS;

    const { rerender } = render(
      <CatchCard
        caught={{ left: 1, pigeon, times: 1 }}
        onDone={vi.fn()}
        onOpen={vi.fn()}
      />
    );

    expect(screen.queryByText("+1")).toBeNull();
    rerender(
      <CatchCard
        caught={{ left: 0, pigeon, times: 4 }}
        onDone={vi.fn()}
        onOpen={vi.fn()}
      />
    );
    expect(screen.getByText("+1")).toBeTruthy();
    expect(screen.getByText("×4")).toBeTruthy();
    // The number it had, which only shows until then
    expect(screen.getByText("×3").getAttribute("aria-hidden")).toBe("true");
  });

  it("says when one got away, without saying which it was", () => {
    render(
      <CatchCard
        caught={{ left: 0, pigeon: null, times: 0 }}
        onDone={vi.fn()}
        onOpen={vi.fn()}
      />
    );

    const card = screen.getByRole("button");
    expect(card.textContent).toContain("It got away!");
    expect(card.textContent).toContain("None left to catch today");
    expect(card.querySelector("img")?.getAttribute("src")).toBe(
      "/pigeons/unknown.webp"
    );
  });
});
