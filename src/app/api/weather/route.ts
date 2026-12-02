import { CITY_IDS } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import { fetchWeather } from "@/lib/weather";
import type { Weather } from "@/lib/weather";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/** How long one answer from Open-Meteo serves every visitor */
export const FRESH_MS = 10 * 60_000;

// The last weather for each city, shared by every visitor, so the page asks
// Open-Meteo a few times an hour whatever the traffic
const latest = new Map<CityId, Weather>();

const cityOf = (request: Request) => {
  const asked = new URL(request.url).searchParams.get("city");

  return CITY_IDS.find((id) => id === asked);
};

/**
 * The weather in one of the page's cities, from Open-Meteo. The server asks,
 * not the visitor's browser, so a visitor's address never reaches Open-Meteo.
 */
export const GET = async (request: Request) => {
  const city = cityOf(request);

  if (!city) {
    return Response.json(
      { error: "unknown city" },
      { headers: NO_STORE, status: 400 }
    );
  }

  const cached = latest.get(city);

  if (cached && Date.now() - cached.at < FRESH_MS) {
    return Response.json(cached, { headers: NO_STORE });
  }

  const fresh = await fetchWeather(city);

  if (fresh) {
    latest.set(city, fresh);

    return Response.json(fresh, { headers: NO_STORE });
  }

  // Open-Meteo is down: an older answer is better than none
  if (cached) {
    return Response.json(cached, { headers: NO_STORE });
  }

  return Response.json(
    { error: "no weather" },
    { headers: NO_STORE, status: 502 }
  );
};
