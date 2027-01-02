import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LEGAL, LEGAL_SLUGS } from "@/lib/legal";

import { generateMetadata } from "./page";

describe("link previews of the legal pages", () => {
  it.each(LEGAL_SLUGS)("gives /%s its own words and picture", async (legal) => {
    const { description, openGraph, title } = await generateMetadata({
      params: Promise.resolve({ legal }),
    });

    expect(title).toBe(`${LEGAL.en[legal].title} · irmahs.dev`);
    expect(description).toBe(LEGAL.en[legal].lead);
    expect(openGraph).toMatchObject({
      description,
      images: [{ height: 630, url: `/previews/${legal}.jpg`, width: 1200 }],
      title,
      url: `/${legal}`,
    });
  });

  it.each(LEGAL_SLUGS)("has the picture of /%s, a JPEG", (legal) => {
    const picture = readFileSync(`public/previews/${legal}.jpg`);

    expect([...picture.subarray(0, 3)]).toStrictEqual([0xff, 0xd8, 0xff]);
  });
});
