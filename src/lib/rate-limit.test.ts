import { beforeEach, describe, expect, it, vi } from "vitest";

/** A fresh module, so no visitor has asked anything yet */
const load = () => import("./rate-limit");

beforeEach(() => {
  vi.resetModules();
});

describe("allowRequest", () => {
  it("lets each visitor ask a few questions a minute, then waits", async () => {
    const { MAX_PER_WINDOW, allowRequest } = await load();

    for (let i = 0; i < MAX_PER_WINDOW; i += 1) {
      expect(allowRequest("a", 1000 + i)).toBe(true);
    }

    expect(allowRequest("a", 2000)).toBe(false);
    // Someone else is counted on their own
    expect(allowRequest("b", 2000)).toBe(true);
    // A minute after their first question, they can ask again
    expect(allowRequest("a", 61_000)).toBe(true);
  });
});

describe("createRateLimit", () => {
  it("keeps its own count, apart from the chat's", async () => {
    const { allowRequest, createRateLimit } = await load();
    const allowTwo = createRateLimit(2);

    expect(allowTwo("a", 0)).toBe(true);
    expect(allowTwo("a", 1)).toBe(true);
    expect(allowTwo("a", 2)).toBe(false);
    // The chat's limit hasn't been touched
    expect(allowRequest("a", 3)).toBe(true);
  });
});

describe("allowToday", () => {
  it("answers a set number of questions a day, from everyone together", async () => {
    const { MAX_PER_DAY, allowToday } = await load();
    const noon = Date.UTC(2026, 11, 2, 12);

    for (let i = 0; i < MAX_PER_DAY; i += 1) {
      expect(allowToday(noon + i)).toBe(true);
    }

    expect(allowToday(noon + MAX_PER_DAY)).toBe(false);
    // A new UTC day starts the count again
    expect(allowToday(Date.UTC(2026, 11, 3, 0, 0, 1))).toBe(true);
  });
});
