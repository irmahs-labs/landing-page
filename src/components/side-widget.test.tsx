import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SideWidget } from "./side-widget";

// Diwali 2026, a Sunday, in the visitor's own time zone
const NOW = new Date("2026-11-08T12:00:00");

beforeEach(() => {
  // jsdom lays nothing out: the calendar's list gets room for four lines
  vi.stubGlobal(
    "ResizeObserver",
    class {
      listener: (entries: { contentRect: { height: number } }[]) => void;
      constructor(
        listener: (entries: { contentRect: { height: number } }[]) => void
      ) {
        this.listener = listener;
      }
      disconnect = vi.fn();
      observe = () => this.listener([{ contentRect: { height: 200 } }]);
    }
  );

  // Nothing playing, as Spotify would say when quiet
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ playing: false }))
  );
});

/** The names on the calendar's list, in order */
const listed = () =>
  [...document.querySelectorAll(".cal-item__name")].map(
    (name) => name.textContent
  );

/** The days on the calendar's list, in order */
const dates = () =>
  [...document.querySelectorAll(".cal-item__when")].map(
    (when) => when.textContent ?? ""
  );

describe("SideWidget", () => {
  it("opens on the calendar, today pressed, and swaps to the music", () => {
    render(<SideWidget now={NOW} />);

    expect(
      screen.getByRole("region", { name: "Festival calendar" })
    ).toBeTruthy();
    // This month's name between its arrows, no month grid
    expect(screen.getByRole("heading", { name: "November" })).toBeTruthy();
    expect(document.querySelector(".cal-day")).toBeNull();
    // Moon phases from 8 November on, the next first
    expect(listed().length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /music/u }));
    expect(
      screen.getByRole("region", { name: "Now playing on Spotify" })
    ).toBeTruthy();
    expect(localStorage.getItem("widget")).toBe("music");
  });

  it("shows the festivals of the calendars picked, and keeps the pick", () => {
    render(<SideWidget now={NOW} />);

    fireEvent.click(screen.getByRole("button", { name: /Calendars/u }));
    // The Moon is always on: not one to pick
    expect(screen.queryByRole("button", { name: /Moon/u })).toBeNull();
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Hindu/u }));
      fireEvent.click(screen.getByRole("button", { name: /Buddhist/u }));
    });
    fireEvent.click(screen.getByRole("button", { name: "done" }));

    expect(
      JSON.parse(localStorage.getItem("festival-calendars") ?? "")
    ).toEqual(["buddhist", "hindu"]);
    expect(
      screen.getByRole("button", { name: /Add Dīwālī to your calendar/u })
    ).toBeTruthy();
  });

  it("lists this month from today, and the arrows move a month", () => {
    render(<SideWidget now={new Date("2026-11-28T12:00:00")} />);

    // Only what's left of November: nothing from December yet
    expect(dates().some((date) => date.includes("Dec"))).toBe(false);
    expect(
      screen.getByRole("button", { name: "Previous month" })
    ).toHaveProperty("disabled", true);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "December" })).toBeTruthy();
    expect(dates().length).toBeGreaterThan(0);
    expect(dates().every((date) => date.includes("Dec"))).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "January 2027" })).toBeTruthy();
  });

  it("marks a day whose date is the French one", () => {
    localStorage.setItem("festival-calendars", JSON.stringify(["commercial"]));
    render(<SideWidget now={new Date("2027-05-30T12:00:00")} />);
    expect(screen.getByText("Mother’s Day*")).toBeTruthy();
    expect(screen.getByText("*French date")).toBeTruthy();
  });

  it("puts a dot for each page when the month has more than fit", () => {
    // Four lines fit; every calendar picked fills more than one page
    localStorage.setItem(
      "festival-calendars",
      JSON.stringify(["buddhist", "hindu"])
    );
    render(<SideWidget now={new Date("2026-11-01T12:00:00")} />);

    const dots = screen.getAllByRole("button", { name: /^Page \d of \d$/u });
    expect(dots.length).toBeGreaterThan(1);
    expect(dots[0]?.getAttribute("aria-current")).toBe("page");

    const first = listed();
    fireEvent.click(screen.getByRole("button", { name: /^Page 2 of/u }));
    expect(listed()).not.toEqual(first);
    expect(
      screen
        .getByRole("button", { name: /^Page 2 of/u })
        .getAttribute("aria-current")
    ).toBe("page");
  });
});
