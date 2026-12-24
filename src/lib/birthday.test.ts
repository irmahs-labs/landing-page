import { describe, expect, it } from "vitest";

import { isBirthday } from "./birthday";

describe("isBirthday", () => {
  it("is all of the 2nd of January, whatever the year", () => {
    expect(isBirthday(new Date(2027, 0, 2, 0, 0))).toBe(true);
    expect(isBirthday(new Date(2031, 0, 2, 23, 59))).toBe(true);
  });

  it("is no other day", () => {
    expect(isBirthday(new Date(2027, 0, 1, 23, 59))).toBe(false);
    expect(isBirthday(new Date(2027, 0, 3, 0, 0))).toBe(false);
    expect(isBirthday(new Date(2027, 1, 2, 12))).toBe(false);
  });
});
