import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarWindow } from "./calendar-window";

// Diwali 2026, a Sunday, in the visitor's own time zone
const NOW = new Date("2026-11-08T12:00:00");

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

/** The one a phone shows of the list */
const shown = () =>
  [...document.querySelectorAll('[data-shown="true"] .cal-item__name')].map(
    (name) => name.textContent
  );

describe("CalendarWindow", () => {
  it("opens on this month, named between its arrows", () => {
    render(<CalendarWindow now={NOW} />);
    expect(
      screen.getByRole("region", { name: "Festival calendar" })
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "November" })).toBeTruthy();
    // Moon phases from 8 November on, the next first
    expect(listed().length).toBeGreaterThan(0);
  });

  it("starts with the days for everyone, before anything is picked", () => {
    render(<CalendarWindow now={new Date(2026, 11, 24, 12)} />);
    expect(listed()).toContain("Christmas");
    expect(listed()).toContain("New Year’s Eve");
    fireEvent.click(screen.getByRole("button", { name: /Calendars/u }));

    const pressed = screen
      .getAllByRole("button", { pressed: true })
      .map((chip) => chip.textContent);

    expect(pressed).toEqual(["🎊Cultural traditions", "🛍️Commercial holidays"]);
  });

  it("shows the festivals of the calendars picked, and keeps the pick", () => {
    render(<CalendarWindow now={NOW} />);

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
    ).toEqual(["buddhist", "hindu", "cultural", "commercial"]);
    expect(
      screen.getByRole("button", { name: /Add Dīwālī to your calendar/u })
    ).toBeTruthy();
  });

  it("lists this month from today, and the arrows move a month", () => {
    render(<CalendarWindow now={new Date("2026-11-28T12:00:00")} />);

    // Only what's left of November: nothing from December yet
    expect(dates().some((date) => date.includes("Dec"))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "December" })).toBeTruthy();
    expect(dates().length).toBeGreaterThan(0);
    expect(dates().every((date) => date.includes("Dec"))).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "January 2027" })).toBeTruthy();
  });

  it("draws the month as weeks from Monday, with today marked", () => {
    render(<CalendarWindow now={NOW} />);
    expect(
      screen.getAllByRole("columnheader").map((th) => th.textContent)
    ).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);

    // 1 November 2026 is a Sunday: alone in the first of six weeks
    const [, firstWeek, ...rest] = screen.getAllByRole("row");
    expect(firstWeek?.textContent).toBe("1🌗");
    expect(rest).toHaveLength(5);
    expect(
      document.querySelector('[aria-current="date"]')?.textContent
    ).toContain("8");
  });

  it("puts each festival's emoji on its days, and lists a day pressed", () => {
    localStorage.setItem("festival-calendars", JSON.stringify(["hindu"]));
    render(<CalendarWindow now={NOW} />);
    const all = listed();

    const diwali = screen.getByRole("button", {
      name: /^Sunday 8 November: .*Dīwālī/u,
    });

    expect(diwali.textContent).toContain("🪔");

    fireEvent.click(diwali);
    expect(diwali.getAttribute("aria-pressed")).toBe("true");
    expect(listed().length).toBeLessThan(all.length);
    expect(listed().some((name) => name?.includes("Dīwālī"))).toBe(true);

    fireEvent.click(diwali);
    expect(listed()).toEqual(all);
  });

  it("puts one emoji on a day, and how many more there are", () => {
    render(<CalendarWindow now={new Date(2026, 11, 24, 12)} />);

    // The fireworks start that day, where Kwanzaa began before
    const eve = screen.getByRole("button", { name: /^Thursday 31 December/u });

    expect(eve.querySelector(".cal-day__marks")?.textContent).toBe("🎆+1");
  });

  it("steps through the list one at a time, for phones", () => {
    render(<CalendarWindow now={new Date(2026, 11, 24, 12)} />);

    const names = listed();
    const next = screen.getByRole("button", { name: "Next event" });
    const back = screen.getByRole("button", { name: "Previous event" });

    expect(shown()).toEqual([names[0]]);
    expect(back.hasAttribute("disabled")).toBe(true);
    fireEvent.click(next);
    expect(shown()).toEqual([names[1]]);

    // A day pressed starts from its own first
    fireEvent.click(
      screen.getByRole("button", { name: /^Thursday 31 December/u })
    );
    expect(listed()).toHaveLength(2);
    expect(shown()).toEqual([listed()[0]]);
  });

  it("names a picked calendar's emoji on hover, for browsers without it", () => {
    localStorage.setItem("festival-calendars", JSON.stringify(["sikh"]));
    render(<CalendarWindow now={NOW} />);
    expect(screen.getByTitle("Sikh").textContent).toBe("🪯");
  });

  it("marks a day whose date is the French one", () => {
    localStorage.setItem("festival-calendars", JSON.stringify(["commercial"]));
    render(<CalendarWindow now={new Date(2027, 4, 1, 12)} />);
    expect(listed()).toContain("Mother’s Day*");
    expect(screen.getByText("*French date")).toBeTruthy();
  });

  it("goes back in time, and to today in one press", () => {
    render(<CalendarWindow now={NOW} />);
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("heading", { name: "October" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByRole("heading", { name: "November" })).toBeTruthy();
  });
});
