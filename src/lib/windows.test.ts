import { describe, expect, it } from "vitest";

import { AT_FIRST, toggleWindow } from "./windows";

describe("toggleWindow", () => {
  it("opens and closes any number of windows on a desktop", () => {
    const opened = toggleWindow(AT_FIRST, "projects", false);
    expect(opened.desktop).toEqual(["profile", "weather", "music", "projects"]);
    expect(opened.phone).toEqual(AT_FIRST.phone);
    expect(toggleWindow(opened, "profile", false).desktop).toEqual([
      "weather",
      "music",
      "projects",
    ]);
  });

  it("shows one window at a time on a phone, beside the weather", () => {
    const chat = toggleWindow(AT_FIRST, "chat", true);
    expect(chat.phone).toEqual(["weather", "chat"]);
    expect(toggleWindow(chat, "chat", true).phone).toEqual(["weather"]);
    expect(chat.desktop).toEqual(AT_FIRST.desktop);
  });

  it("puts the weather away on a phone without touching the open window", () => {
    const away = toggleWindow(AT_FIRST, "weather", true);
    expect(away.phone).toEqual(["profile"]);
    expect(toggleWindow(away, "weather", true).phone).toEqual([
      "profile",
      "weather",
    ]);
  });
});
