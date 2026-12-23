import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type {
  Riverfront as Scene,
  startRiverfront,
} from "@/lib/riverfront/scene";
import { motion } from "@/test/setup";

import { Riverfront } from "./riverfront";

const scene = {
  show: vi.fn(),
  startle: vi.fn<Scene["startle"]>(() => 7),
  stop: vi.fn(),
  walk: vi.fn(),
};

const start = vi.fn<typeof startRiverfront>(() => scene);
const onCatch = vi.fn();

const PHASE = {
  deep: 0,
  isDay: true,
  prog: 0.5,
  riseM: 522,
  setM: 1014,
  twilight: 0,
};

const riverfront = (caught: ReadonlySet<number> = new Set()) => (
  <div>
    <Riverfront
      caught={caught}
      cityId="paris"
      now={new Date("2026-12-22T12:00:00Z")}
      onCatch={onCatch}
      phase={PHASE}
      start={start}
      weather={undefined}
    />
    <div className="window">Profile</div>
  </div>
);

const show = () => render(riverfront());

describe("Riverfront", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    start.mockReturnValue(scene);
  });

  it("shows the city by its own sunrise and sunset, and stops with the page", () => {
    const { unmount } = show();
    expect(scene.show).toHaveBeenLastCalledWith(
      expect.objectContaining({ city: "paris", sunrise: 8.7, sunset: 16.9 })
    );
    unmount();
    expect(scene.stop).toHaveBeenCalledOnce();
  });

  it("sends one walker for each click on the scene, none on a window", () => {
    show();
    fireEvent.click(screen.getByText("Profile"));
    expect(scene.walk).not.toHaveBeenCalled();
    fireEvent.click(document.querySelector("canvas") ?? document.body, {
      clientX: 420,
    });
    expect(scene.walk).toHaveBeenCalledExactlyOnceWith(420);
  });

  it("does it from the keyboard too", () => {
    show();
    fireEvent.click(
      screen.getByRole("button", { name: "Send someone for a walk" })
    );
    expect(scene.walk).toHaveBeenCalledOnce();
  });

  it("catches the pigeon pressed, once, and sends no walker", () => {
    show();
    const told = start.mock.lastCall?.[1].onPigeons;

    act(() =>
      told?.([
        { height: 50, near: true, slot: 6, x: 120, y: 700 },
        { height: 7, near: false, slot: 0, x: 400, y: 600 },
      ])
    );

    const [near, far] = screen.getAllByRole("button", { name: "A pigeon" });
    expect(near?.style).toMatchObject({
      height: "50px",
      left: "95px",
      top: "650px",
    });
    // Never too small to press
    expect(far?.style).toMatchObject({ height: "24px", width: "24px" });
    // The small ones are too many to step through
    expect([near?.tabIndex, far?.tabIndex]).toEqual([0, -1]);

    fireEvent.click(near ?? document.body);
    expect(scene.startle).toHaveBeenCalledExactlyOnceWith(6);
    expect(onCatch).toHaveBeenCalledExactlyOnceWith(7);
    expect(scene.walk).not.toHaveBeenCalled();

    // It had just flown off by itself
    scene.startle.mockReturnValueOnce(null);
    fireEvent.click(near ?? document.body);
    expect(onCatch).toHaveBeenCalledOnce();
    act(() => told?.([]));
    expect(screen.queryByRole("button", { name: "A pigeon" })).toBeNull();
  });

  it("tells the scene which are in the collection, without starting over", () => {
    const { rerender } = show();
    const asked = start.mock.lastCall?.[1].caught;
    expect(asked?.().size).toBe(0);
    rerender(riverfront(new Set([7])));
    expect([...(asked?.() ?? [])]).toEqual([7]);
    expect(start).toHaveBeenCalledOnce();
  });

  it("holds still for those who asked for less motion", () => {
    motion.reduced = true;
    show();
    expect(start).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ still: true })
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});
