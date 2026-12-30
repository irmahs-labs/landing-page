import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ArchivePage } from "./archive-page";

const pictures = () =>
  [...document.querySelectorAll<HTMLImageElement>(".archive__shot img")].map(
    (img) => img.getAttribute("src")
  );

describe("ArchivePage", () => {
  beforeEach(() => localStorage.clear());

  it("switches every picture between light and dark", () => {
    render(<ArchivePage />);
    expect(pictures()).toContain("/archive/landing-v2-home-dark-desktop.webp");
    fireEvent.click(screen.getByRole("switch", { name: "Light mode" }));
    expect(pictures()).toContain("/archive/landing-v2-home-light-desktop.webp");
    expect(pictures().some((src) => src?.includes("-dark-"))).toBe(false);
  });

  it("switches every picture between desktop and phone", () => {
    render(<ArchivePage />);
    fireEvent.click(screen.getByRole("button", { name: "Phone" }));
    expect(pictures().every((src) => src?.endsWith("-phone.webp"))).toBe(true);
  });

  it("keeps the picked page when the mode changes", () => {
    render(<ArchivePage />);
    fireEvent.click(screen.getByRole("button", { name: "The rulers" }));
    fireEvent.click(screen.getByRole("switch", { name: "Light mode" }));
    expect(pictures()).toContain(
      "/archive/draconia-v2-rulers-light-desktop.webp"
    );
  });

  it("shows the only mode a version had, and says so", () => {
    render(<ArchivePage />);
    expect(pictures()).toContain(
      "/archive/portfolio-v1-home-light-desktop.webp"
    );
    expect(screen.getAllByText("Light only")).toHaveLength(2);
  });
});
