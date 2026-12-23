import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { motion } from "@/test/setup";

import { Riverfront } from "./riverfront";

const scene = { show: vi.fn(), stop: vi.fn(), walk: vi.fn() };
const start = vi.fn(() => scene);

const PHASE = {
  deep: 0,
  isDay: true,
  prog: 0.5,
  riseM: 522,
  setM: 1014,
  twilight: 0,
};

const show = () =>
  render(
    <div className="desktop" data-testid="desktop">
      <Riverfront
        cityId="paris"
        now={new Date("2026-12-22T12:00:00Z")}
        phase={PHASE}
        start={start}
        weather={undefined}
      />
      <div className="window">Profile</div>
    </div>
  );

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
    fireEvent.click(screen.getByTestId("desktop"), { clientX: 420 });
    expect(scene.walk).toHaveBeenCalledExactlyOnceWith(420);
  });

  it("does it from the keyboard too", () => {
    show();
    fireEvent.click(
      screen.getByRole("button", { name: "Send someone for a walk" })
    );
    expect(scene.walk).toHaveBeenCalledOnce();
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
