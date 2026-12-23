import { describe, expect, it } from "vitest";

import { AT_FIRST, toggleWindow } from "./windows";

describe("toggleWindow", () => {
  it("opens and closes any number of windows on a desktop", () => {
    const opened = toggleWindow(AT_FIRST, "projects", "desktop");
    expect(opened.desktop).toEqual([...AT_FIRST.desktop, "projects"]);
    expect(opened.phone).toEqual(AT_FIRST.phone);
    expect(opened.tablet).toEqual(AT_FIRST.tablet);
    expect(toggleWindow(opened, "profile", "desktop").desktop).toEqual([
      "weather",
      "music",
      "calendar",
      "projects",
    ]);
  });

  it("shows one window at a time on a phone, beside the weather", () => {
    const chat = toggleWindow(AT_FIRST, "chat", "phone");
    expect(chat.phone).toEqual(["weather", "chat"]);
    expect(toggleWindow(chat, "chat", "phone").phone).toEqual(["weather"]);
    expect(chat.desktop).toEqual(AT_FIRST.desktop);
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
