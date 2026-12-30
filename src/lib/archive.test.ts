import { existsSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";

import { ARCHIVE, DEVICES, MODES, pictureOf, shotsIn } from "./archive";

const versions = ARCHIVE.flatMap((app) => app.versions);

const files = versions.flatMap((version) =>
  version.shots.flatMap((shot) =>
    shot.modes.flatMap((mode) =>
      DEVICES.map((device) => pictureOf(shot, mode, device))
    )
  )
);

describe("ARCHIVE", () => {
  it("has a picture for every shot, and a shot for every picture", () => {
    expect(files.toSorted()).toEqual(
      readdirSync("public/archive")
        .filter((name) => name.endsWith(".webp"))
        .map((name) => `/archive/${name}`)
        .toSorted()
    );
  });

  it("has a small copy of every picture", () => {
    expect(
      files.filter(
        (file) =>
          !existsSync(`public${file.replace("/archive/", "/archive/thumbs/")}`)
      )
    ).toEqual([]);
  });

  it("always has something to show, in the mode it says", () => {
    for (const version of versions) {
      for (const wanted of MODES) {
        const { mode, shots } = shotsIn(version, wanted);
        expect(shots.length).toBeGreaterThan(0);
        expect(shots.every((shot) => shot.modes.includes(mode))).toBe(true);
      }
    }
  });

  it("goes from an app's oldest version to its newest", () => {
    for (const app of ARCHIVE) {
      const months = app.versions.map((version) => version.since);
      expect(months).toEqual(months.toSorted());
    }
  });

  it("stays out of the sitemap", () => {
    expect(sitemap().some((page) => page.url.includes("archive"))).toBe(false);
  });
});
