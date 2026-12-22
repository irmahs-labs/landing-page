import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { APPS } from "@/lib/apps";

import { Landing } from "./landing";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      disconnect = vi.fn();
      observe = vi.fn();
    }
  );
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
});

const isOpen = (name: string) =>
  screen.getByRole("region", { name }).dataset.desktop;

describe("Landing", () => {
  it("opens on the profile, the local time and the music", () => {
    render(<Landing />);
    expect(isOpen("Profile")).toBe("true");
    expect(isOpen("Local time and weather")).toBe("true");
    expect(isOpen("Now playing on Spotify")).toBe("true");
    expect(isOpen("Projects")).toBe("false");
    expect(isOpen("Ask about me")).toBe("false");
  });

  it("opens a window from its shortcut, and closes it back to there", () => {
    render(<Landing />);
    const shortcut = screen.getByRole("button", { name: "Ask about me" });
    fireEvent.click(shortcut);
    expect(isOpen("Ask about me")).toBe("true");
    expect(shortcut.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Close Ask about me" }));
    expect(isOpen("Ask about me")).toBe("false");
    expect(document.activeElement).toBe(shortcut);
  });

  it("links every app once, from the dock or the projects", () => {
    render(<Landing />);

    for (const app of APPS) {
      expect(document.querySelectorAll(`a[href="${app.href}"]`)).toHaveLength(
        1
      );
    }
  });
});
