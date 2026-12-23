import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { chooseLanguage } from "@/lib/language";
import { CVS } from "@/lib/socials";

import { LanguageToggle } from "./language-toggle";
import { ProfileWindow } from "./profile-window";

afterEach(() => {
  act(() => chooseLanguage("en"));
  localStorage.clear();
});

const pressed = (name: string) =>
  screen
    .getAllByRole("button", { name })
    .map((b) => b.getAttribute("aria-pressed"));

describe("LanguageToggle", () => {
  it("shows English pressed until French is picked", () => {
    render(<LanguageToggle />);
    expect(pressed("EN, English")).toEqual(["true"]);
    fireEvent.click(screen.getByRole("button", { name: "FR, Français" }));
    expect(pressed("FR, Français")).toEqual(["true"]);
    expect(pressed("EN, English")).toEqual(["false"]);
    expect(screen.getByRole("group", { name: "Langue" })).toBeDefined();
  });

  it("puts the profile, and the CV it offers, in the same language", () => {
    render(
      <>
        <LanguageToggle />
        <ProfileWindow />
      </>
    );
    fireEvent.click(screen.getByRole("button", { name: "FR, Français" }));
    expect(screen.getByText("Ingénieure logiciel créative")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: "Télécharger mon CV" })
        .getAttribute("href")
    ).toBe(CVS.fr.href);
  });
});
