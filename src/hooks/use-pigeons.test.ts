import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PIGEONS } from "@/lib/pigeons";

import { keepPigeon, usePigeons } from "./use-pigeons";

const EVENING = new Date(2026, 11, 23, 21, 0);
const MORNING = new Date(2026, 11, 24, 9, 0);

beforeEach(() => {
  vi.useFakeTimers({ now: EVENING });
});

/** What keeping a pigeon says */
const got = (id: string) => {
  let kept: ReturnType<typeof keepPigeon> = null;

  act(() => {
    kept = keepPigeon(id, "paris");
  });

  return kept;
};

describe("usePigeons", () => {
  it("keeps two a day, lets the third go, and starts again the next day", () => {
    const { rerender, result } = renderHook(({ now }) => usePigeons(now), {
      initialProps: { now: EVENING },
    });

    expect(result.current.left).toBe(2);
    expect(got("blue-bar")).toEqual({ left: 1 });
    expect(got("brown-bar")).toEqual({ left: 0 });
    expect(got("white")).toBeNull();
    expect(result.current.left).toBe(0);
    expect([...result.current.collection.keys()]).toEqual([
      "blue-bar",
      "brown-bar",
    ]);
    // As the riverfront knows them
    expect([...result.current.caught].map((i) => PIGEONS[i]?.id)).toEqual([
      "blue-bar",
      "brown-bar",
    ]);

    vi.setSystemTime(MORNING);
    rerender({ now: MORNING });
    expect(result.current.left).toBe(2);
    expect(got("white")).toEqual({ left: 1 });
    expect(result.current.collection.size).toBe(3);
  });
});
