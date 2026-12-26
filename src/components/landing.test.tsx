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

/** The tests' window is as wide as a tablet */
const isOpenHere = (name: string) =>
  screen.getByRole("region", { name }).dataset.tablet;

describe("Landing", () => {
  it("opens on the profile and the weather alone", () => {
    render(<Landing />);
    expect(isOpen("Profile")).toBe("true");
    expect(isOpen("Local time and weather")).toBe("true");
    expect(isOpen("Now playing on Spotify")).toBe("false");
    expect(isOpen("Festival calendar")).toBe("false");
    expect(isOpen("Ask about me")).toBe("false");
    expect(isOpen("Projects")).toBe("false");
    expect(isOpenHere("Profile")).toBe("true");
    expect(isOpenHere("Local time and weather")).toBe("true");
    expect(isOpenHere("Now playing on Spotify")).toBe("false");
    expect(isOpenHere("Ask about me")).toBe("false");
  });

  it("opens a window from its shortcut, and closes it back to there", () => {
    render(<Landing />);
    const shortcut = screen.getByRole("button", { name: "Projects" });
    fireEvent.click(shortcut);
    expect(isOpenHere("Projects")).toBe("true");
    expect(shortcut.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Close Projects" }));
    expect(isOpenHere("Projects")).toBe("false");
    expect(document.activeElement).toBe(shortcut);
  });

  it("opens the chat from its floating button, and closes it back to there", () => {
    render(<Landing />);
    const button = screen.getByRole("button", { name: "Ask about me" });
    expect(button.closest(".shortcuts")).toBeNull();
    fireEvent.click(button);
    expect(isOpenHere("Ask about me")).toBe("true");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(screen.getByLabelText("Your question"));

    fireEvent.click(screen.getByRole("button", { name: "Close Ask about me" }));
    expect(isOpenHere("Ask about me")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("links every app once, from the dock or the projects", () => {
    render(<Landing />);

    for (const app of APPS) {
      expect(document.querySelectorAll(`a[href="${app.href}"]`)).toHaveLength(
        1
      );
    }
  });

  it("opens each app in the same tab, unless it has no way back", () => {
    render(<Landing />);

    for (const app of APPS) {
      const link = document.querySelector(`a[href="${app.href}"]`);
      expect(link?.getAttribute("target")).toBe(app.newTab ? "_blank" : null);
      expect(link?.textContent?.includes("new tab")).toBe(Boolean(app.newTab));
    }
  });
});
