import { describe, expect, it, vi } from "vitest";

import { fetchWeather, loadWeather } from "./weather";

const answer = (temperature: number, code: number) =>
  Response.json({
    current: { temperature_2m: temperature, weather_code: code },
  });

describe("fetchWeather", () => {
  it("asks Open-Meteo for the city and rounds the temperature", async () => {
    const fetch = vi.fn(() => Promise.resolve(answer(16.6, 3)));
    vi.stubGlobal("fetch", fetch);
    const wx = await fetchWeather("paris");
    expect(String(fetch.mock.calls[0]?.at(0))).toContain("api.open-meteo.com");
    expect(wx).toMatchObject({
      cond: { en: "Overcast", fr: "Couvert" },
      rainy: false,
      sky: "overcast",
      temp: "17°",
    });
  });

  it("knows rain when it sees it", async () => {
    vi.stubGlobal("fetch", () => Promise.resolve(answer(12, 63)));
    expect(await fetchWeather("paris")).toMatchObject({
      cond: { en: "Rain", fr: "Pluie" },
      rainy: true,
      sky: "rain",
    });
  });

  it("shows a dash for a code it doesn't know", async () => {
    vi.stubGlobal("fetch", () => Promise.resolve(answer(30, 1234)));
    const wx = await fetchWeather("phnom-penh");
    expect(wx).toMatchObject({ cond: { en: "—" }, sky: "overcast" });
  });

  it("gives up quietly when the request fails", async () => {
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response("", { status: 500 }))
    );
    expect(await fetchWeather("paris")).toBeNull();
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("offline")));
    expect(await fetchWeather("paris")).toBeNull();
  });
});

describe("loadWeather", () => {
  it("asks this site's own server, never Open-Meteo", async () => {
    const fetch = vi.fn(() =>
      Promise.resolve(
        Response.json({
          at: 1,
          cond: { en: "Overcast", fr: "Couvert" },
          rainy: false,
          sky: "overcast",
          temp: "9°",
        })
      )
    );

    vi.stubGlobal("fetch", fetch);
    expect(await loadWeather("phnom-penh")).toMatchObject({ temp: "9°" });
    expect(fetch.mock.calls[0]?.at(0)).toBe("/api/weather?city=phnom-penh");
  });

  it("keeps the placeholder when the server has no weather", async () => {
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response("", { status: 502 }))
    );
    expect(await loadWeather("paris")).toBeNull();
  });
});
