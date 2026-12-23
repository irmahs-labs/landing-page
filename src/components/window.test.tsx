import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Window } from "./window";

describe("Window", () => {
  it("is a labelled region with its title in the bar", () => {
    render(
      <Window label="Profile" meta="2 items" title="profile.exe">
        <p>hello</p>
      </Window>
    );
    const region = screen.getByRole("region", { name: "Profile" });
    expect(region.querySelector(".titlebar")?.textContent).toContain(
      "profile.exe"
    );
    expect(region.querySelector(".titlebar-meta")?.textContent).toBe("2 items");
    expect(screen.getByText("hello")).toBeDefined();
  });

  it("comes to the front when pressed", () => {
    render(
      <>
        <Window label="One" title="one">
          <p>1</p>
        </Window>
        <Window label="Two" title="two">
          <p>2</p>
        </Window>
      </>
    );
    const one = screen.getByRole("region", { name: "One" });
    const two = screen.getByRole("region", { name: "Two" });
    fireEvent.pointerDown(one);
    fireEvent.pointerDown(two);
    expect(Number(two.style.zIndex)).toBeGreaterThan(Number(one.style.zIndex));
    fireEvent.pointerDown(one);
    expect(Number(one.style.zIndex)).toBeGreaterThan(Number(two.style.zIndex));
  });

  it("grows and shrinks back with the green button, closing included", () => {
    render(
      <Window
        frame={{ desktop: true, onHide: vi.fn(), phone: false, tablet: true }}
        label="Profile"
        title="Profile"
      >
        <p>hello</p>
      </Window>
    );
    const region = screen.getByRole("region", { name: "Profile" });
    const green = screen.getByRole("button", { name: "Enlarge Profile" });
    fireEvent.click(green);
    expect(region.dataset.big).toBe("true");
    expect(green.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(green);
    expect(region.dataset.big).toBeUndefined();

    fireEvent.click(green);
    fireEvent.click(screen.getByRole("button", { name: "Close Profile" }));
    expect(region.dataset.big).toBeUndefined();
  });

  it("is put away by its yellow and red buttons", () => {
    const onHide = vi.fn();
    render(
      <Window
        frame={{ desktop: true, onHide, phone: false, tablet: true }}
        label="Profile"
        title="Profile"
      >
        <p>hello</p>
      </Window>
    );
    fireEvent.click(screen.getByRole("button", { name: "Minimise Profile" }));
    fireEvent.click(screen.getByRole("button", { name: "Close Profile" }));
    expect(onHide).toHaveBeenCalledTimes(2);
  });
});
