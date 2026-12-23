import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WindFlower } from "./wind-flower";

const lit = (from: number | null) =>
  [
    ...render(<WindFlower from={from} />).container.querySelectorAll(".is-lit"),
  ].map((petal) => petal.getAttribute("transform"));

describe("WindFlower", () => {
  it("lights the petal the wind comes from", () => {
    expect(lit(0)).toEqual(["rotate(0)"]);
    expect(lit(3)).toEqual(["rotate(135)"]);
    expect(lit(6)).toEqual(["rotate(270)"]);
  });

  it("lights none when the air is still", () => {
    expect(lit(null)).toEqual([]);
  });
});
