import { beforeEach, describe, expect, it, vi } from "vitest";

/** A fresh route, so no weather is remembered yet */
const load = () => {
  vi.resetModules();

  return import("./route");
};

const get = (city: string) =>
  new Request(`http://localhost/api/weather?city=${city}`);

const openMeteo = (temperature: number) =>
  vi.fn(() =>
    Promise.resolve(
      Response.json({
        current: { temperature_2m: temperature, weather_code: 0 },
      })
    )
  );

beforeEach(() => {
  vi.useRealTimers();
});

describe("GET /api/weather", () => {
  it("asks Open-Meteo from the server, once for many visitors", async () => {
    const fetch = openMeteo(16.6);
    vi.stubGlobal("fetch", fetch);
    const { GET } = await load();

    const first = await GET(get("paris"));
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ temp: "17°" });
    await GET(get("paris"));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(fetch.mock.calls[0]?.at(0))).toContain("api.open-meteo.com");
  });

  it("asks again once the answer is ten minutes old", async () => {
    vi.useFakeTimers();
    const fetch = openMeteo(20);
    vi.stubGlobal("fetch", fetch);
    const { FRESH_MS, GET } = await load();

    await GET(get("phnom-penh"));
    vi.advanceTimersByTime(FRESH_MS);
    await GET(get("phnom-penh"));
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps the last answer while Open-Meteo is down", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", openMeteo(12));
    const { FRESH_MS, GET } = await load();
    await GET(get("paris"));

    vi.advanceTimersByTime(FRESH_MS);
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("offline")));
    const res = await GET(get("paris"));
    expect(await res.json()).toMatchObject({ temp: "12°" });
  });

  it("turns away a city it doesn't show, without asking Open-Meteo", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const { GET } = await load();
    const res = await GET(get("london"));
    expect(res.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("answers 502 when there is no weather to give", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("offline")));
    const { GET } = await load();
    const res = await GET(get("paris"));
    expect(res.status).toBe(502);
  });
});
