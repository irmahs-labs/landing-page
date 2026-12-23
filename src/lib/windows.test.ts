import { describe, expect, it } from "vitest";

import { AT_FIRST, openWindow, toggleWindow } from "./windows";

describe("toggleWindow", () => {
  it("opens and closes any number of windows on a desktop", () => {
    const opened = toggleWindow(AT_FIRST, "projects", "desktop");
    expect(opened.desktop).toEqual([...AT_FIRST.desktop, "projects"]);
    expect(opened.phone).toEqual(AT_FIRST.phone);
    expect(opened.tablet).toEqual(AT_FIRST.tablet);
    expect(toggleWindow(opened, "profile", "desktop").desktop).toEqual([
      "weather",
      "projects",
    ]);
  });

  it("opens a phone's window over the profile, one at a time", () => {
    const music = toggleWindow(AT_FIRST, "music", "phone");
    expect(music.phone).toEqual(["weather", "profile", "music"]);
    expect(music.desktop).toEqual(AT_FIRST.desktop);
    expect(toggleWindow(music, "calendar", "phone").phone).toEqual([
      "weather",
      "profile",
      "calendar",
    ]);
    expect(toggleWindow(music, "music", "phone")).toEqual(AT_FIRST);
  });

  it("brings a phone's profile out from under a window", () => {
    const music = toggleWindow(AT_FIRST, "music", "phone");
    expect(toggleWindow(music, "profile", "phone")).toEqual(AT_FIRST);
    expect(toggleWindow(AT_FIRST, "profile", "phone").phone).toEqual([
      "weather",
    ]);
  });

  it("opens the chat over a phone's window, which is there again after", () => {
    const chatting = toggleWindow(AT_FIRST, "chat", "phone");
    expect(chatting.phone).toEqual(["weather", "profile", "chat"]);
    expect(toggleWindow(chatting, "chat", "phone")).toEqual(AT_FIRST);
    // Any window asked for from the dock comes out from under the chat
    expect(toggleWindow(chatting, "profile", "phone")).toEqual(AT_FIRST);
    expect(toggleWindow(chatting, "music", "phone").phone).toEqual([
      "weather",
      "profile",
      "music",
    ]);
  });

  it("puts the weather away on a phone without touching the open window", () => {
    const away = toggleWindow(AT_FIRST, "weather", "phone");
    expect(away.phone).toEqual(["profile"]);
    expect(toggleWindow(away, "weather", "phone").phone).toEqual([
      "profile",
      "weather",
    ]);
  });
});

describe("openWindow", () => {
  it("opens the collection and leaves it open when asked again", () => {
    for (const screen of ["desktop", "phone"] as const) {
      const open = openWindow(AT_FIRST, "pigeons", screen);
      expect(open[screen]).toContain("pigeons");
      expect(openWindow(open, "pigeons", screen)).toBe(open);
    }
  });

  it("brings a covered one out on a phone", () => {
    const covered = openWindow(
      openWindow(AT_FIRST, "pigeons", "phone"),
      "chat",
      "phone"
    );

    expect(openWindow(covered, "pigeons", "phone").phone.at(-1)).toBe(
      "pigeons"
    );
  });
});
