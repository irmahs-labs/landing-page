import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MOODS } from "@/lib/moods";
import type { Stage } from "@/lib/tokkae-3d/stage";

import { TokkaeStage } from "./tokkae-stage";

const [plain, angry] = MOODS;

const stage = {
  dispose: vi.fn<Stage["dispose"]>(),
  jump: vi.fn<Stage["jump"]>(),
  resize: vi.fn<Stage["resize"]>(),
  setPlaying: vi.fn<Stage["setPlaying"]>(),
  setSeen: vi.fn<Stage["setSeen"]>(),
  sing: vi.fn<Stage["sing"]>(),
} satisfies Stage;

const createStage = vi.fn<(canvas: HTMLCanvasElement) => Stage>(() => stage);
const load = () => Promise.resolve({ createStage });

/** jsdom watches nothing: the box is never sized nor seen */
class Watcher {
  disconnect = vi.fn();
  observe = vi.fn();
}

const isHere = () =>
  waitFor(() =>
    expect(document.querySelector('[data-look="here"]')).not.toBeNull()
  );

beforeEach(() => {
  vi.clearAllMocks();
  createStage.mockReturnValue(stage);
  vi.stubGlobal("WebGL2RenderingContext", Watcher);
  vi.stubGlobal("ResizeObserver", Watcher);
  vi.stubGlobal("IntersectionObserver", Watcher);
});

describe("TokkaeStage", () => {
  it("sings, pauses and changes mood as she is told", async () => {
    const { rerender, unmount } = render(
      <TokkaeStage load={load} mood={plain} playing />
    );

    await isHere();
    expect(document.querySelector(".stage canvas")).not.toBeNull();
    expect(stage.setPlaying).toHaveBeenLastCalledWith(true);

    rerender(<TokkaeStage load={load} mood={plain} playing={false} />);
    expect(stage.setPlaying).toHaveBeenLastCalledWith(false);

    rerender(<TokkaeStage load={load} mood={angry} playing={false} />);
    expect(stage.sing).toHaveBeenLastCalledWith("angry");

    unmount();
    expect(stage.dispose).toHaveBeenCalledOnce();
  });

  it("jumps at a click", async () => {
    render(<TokkaeStage load={load} mood={plain} playing />);
    await isHere();
    fireEvent.click(screen.getByRole("button", { name: "Make Tokkae jump" }));
    expect(stage.jump).toHaveBeenCalledOnce();
  });

  it("falls back to her pixel self when 3D won't start", async () => {
    createStage.mockImplementation(() => {
      throw new Error("no WebGL");
    });
    render(<TokkaeStage load={load} mood={plain} playing />);
    await waitFor(() =>
      expect(document.querySelector(".stage .emote")).not.toBeNull()
    );
    expect(screen.queryByRole("button")).toBeNull();
  });
});
