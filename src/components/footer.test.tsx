import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Footer } from "./footer";

describe("Footer", () => {
  it("links the legal pages", () => {
    render(<Footer />);
    const legal = screen.getByRole("navigation", { name: "Legal" });
    expect(
      [...legal.querySelectorAll("a")].map((link) => [
        link.textContent,
        link.getAttribute("href"),
      ])
    ).toEqual([
      ["Legal notice", "/legal"],
      ["Privacy", "/privacy"],
      ["Terms of use", "/terms"],
      ["Cookies", "/cookies"],
    ]);
  });
});
