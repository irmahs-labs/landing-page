import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import type { Weather } from "@/lib/weather";

import { airOf } from "./air";
import { loadBirds, loadCity, loadVendor } from "./art";
import {
  advanceBirds,
  drawFarPigeons,
  drawFlyingFlock,
  drawNearPigeons,
} from "./birds";
import { advanceBoats, drawBoats } from "./boats";
import { hourIn, weekdayIn } from "./clock";
import { isAsleep, isClosing, lightAt } from "./daylight";
import {
  drawLampStrip,
  drawLanterns,
  drawLitBuildings,
  drawStreetLamps,
  reflectQuay,
} from "./lights";
import { clamp, SCENE } from "./math";
import { advanceRiver, drawRiver, reflectSky } from "./river";
import { discAt, drawMoon, drawSky, drawTint } from "./sky";
import type { View } from "./sky";
import { drawTrees } from "./trees";
import {
  advanceStand,
  createStand,
  drawStand,
  lightStand,
  settleStand,
} from "./vendor";
import {
  drawBenches,
  drawPeople,
  loadWardrobe,
  lookOf,
  planTrip,
} from "./walkers";
import {
  advanceAir,
  drawFalling,
  drawFog,
  drawRainOnRiver,
  drawWinterBank,
} from "./weather-fx";
import { createWorld } from "./world";
import type { Context, World } from "./world";

/** What the riverfront shows */
export interface Showing {
  city: CityId;
  /** The Moon's angle from the Sun: 0 new, 180 full */
  moon: number;
  /** Sunrise and sunset, in the city's own hours */
  sunrise: number;
  sunset: number;
  weather: Weather | undefined;
}

export interface Riverfront {
  show: (showing: Showing) => void;
  stop: () => void;
  /** Sends someone for a walk from a place on the screen */
  walk: (screenX: number) => void;
}

/** 25 frames a second is plenty for a scene behind the windows */
const FRAME = 40;
const MAX_ZOOM = 1.5;

/** Everything in its order, from the sky to the rain in front. */
const paint = (c: Context, world: World, view: View, weekday: number) => {
  const { air, art, asleep, closed, light } = world;
  const disc = discAt(world, view);
  drawSky(c, world, disc);

  if (!closed) {
    drawFlyingFlock(c, world);
  }

  c.drawImage(art.background, 0, 0, SCENE.width, SCENE.height);
  drawTrees(c, world, "bank");
  drawRiver(c, world);
  reflectSky(c, world, disc);

  if (light.lamps) {
    reflectQuay(world);
  }

  if (world.city === "paris") {
    drawLanterns(c);
  }

  if (air.wet) {
    drawRainOnRiver(c, world);
  }

  if (!asleep) {
    drawFarPigeons(c, world, weekday);
  }

  drawWinterBank(c, world);
  drawBenches(c, world.city);

  if (!asleep) {
    drawStand(c, world);
    drawPeople(c, world, view);
    drawBoats(c, world);

    // The railing they stand on is off a phone's screen
    if (view.left <= 45) {
      drawNearPigeons(c, world, weekday);
    }
  }

  c.drawImage(art.foreground, 0, 0, SCENE.width, SCENE.height);
  drawTrees(c, world, "front");
  drawTint(c, world);

  if (!light.isDay && disc.shows) {
    drawMoon(c, world.moon, disc);
  }

  if (light.lamps) {
    drawLitBuildings(c, world);
    c.save();
    c.globalCompositeOperation = "screen";
    drawStreetLamps(c, world);
    lightStand(c, world);
    c.restore();
    drawLampStrip(c, world);
  }

  drawFog(c, world);
  drawFalling(c, world);
};

const advance = (world: World, step: number) => {
  world.step = step;
  world.time += step;
  advanceAir(world);
  advanceRiver(world);
  advanceBirds(world);

  // Everyone has gone by now: they come back at sunrise
  if (world.asleep) {
    world.people = [];

    if (world.stand) {
      settleStand(world.stand, true);
    }

    for (const lane of world.lanes) {
      lane.start = null;
    }

    return;
  }

  advanceBoats(world);
  advanceStand(world);
};

/** The scene cropped to fill the screen, a little nearer its foot. */
const frameOf = (canvas: HTMLCanvasElement) => {
  const { height, width } = canvas;
  const scale = Math.max(width / SCENE.width, height / SCENE.height);
  const left = (width - scale * SCENE.width) / 2;
  const top = (height - scale * SCENE.height) * 0.63;

  const view: View = {
    bottom: (height - top) / scale,
    left: -left / scale,
    right: (width - left) / scale,
    top: -top / scale,
  };

  return { left, scale, top, view };
};

/** The city's hour and day, unless a preview asks for others */
export interface Preview {
  day?: number;
  hour?: number;
}

/**
 * Starts the riverfront on a canvas. It loads only the city shown, keeps each
 * one as it was left, and holds still when the visitor asked for no motion.
 */
export const startRiverfront = (
  canvas: HTMLCanvasElement,
  {
    onReady,
    preview = {},
    still,
  }: { onReady: () => void; preview?: Preview; still: boolean }
): Riverfront | null => {
  const c = canvas.getContext("2d");

  if (!c) {
    return null;
  }

  const worlds = new Map<CityId, World>();
  const loading = new Set<string>();
  let showing: Showing | null = null;
  let stopped = false;
  let last = 0;
  let checkedAt = 0;
  let request = 0;
  let nextPerson = Math.floor(Math.random() * 60);

  const nowIn = ({ city, moon, sunrise, sunset, weather }: Showing) => {
    const { tz } = CITIES[city];
    const now = new Date();
    const hour = preview.hour ?? hourIn(tz, now);
    const air = airOf(weather);
    const asleep = isAsleep(hour, sunrise);

    return {
      day: preview.day ?? weekdayIn(tz, now),
      state: {
        air,
        asleep,
        closed: air.wet || isClosing(hour, sunrise),
        light: lightAt(hour, sunrise, sunset),
        moon,
      },
    };
  };

  /** Runs `load` once at a time under its name; a failure can be tried again */
  const once = async (name: string, load: () => Promise<void>) => {
    if (loading.has(name)) {
      return;
    }

    loading.add(name);

    try {
      await load();
    } catch {
      // Offline: the plain sky stays, and the next look tries again
    } finally {
      loading.delete(name);
    }
  };

  const draw = () => {
    const world = showing && worlds.get(showing.city);

    if (!world || !canvas.width) {
      return;
    }

    const { left, scale, top, view } = frameOf(canvas);
    c.setTransform(scale, 0, 0, scale, left, top);
    paint(c, world, view, world.stand?.day ?? 0);
  };

  const openCity = (city: CityId) =>
    once(city, async () => {
      const [art, birds] = await Promise.all([loadCity(city), loadBirds()]);

      if (showing && !worlds.has(city)) {
        const { state } = nowIn({ ...showing, city });
        worlds.set(city, createWorld(city, art, birds, state));
      }

      check();
      draw();
      onReady();
    });

  const openStand = (world: World, day: number) =>
    once(`${world.city}-${day}`, async () => {
      const art = await loadVendor(world.city, day);

      if (art) {
        world.stand = createStand(art, day);
        check();
        draw();
      }
    });

  /** Reads the clock and the weather again, and fetches what they call for */
  const check = () => {
    if (!showing || stopped) {
      return;
    }

    const world = worlds.get(showing.city);

    if (!world) {
      void openCity(showing.city);

      return;
    }

    const { day, state } = nowIn(showing);
    Object.assign(world, state);

    if (world.stand?.day !== day) {
      void openStand(world, day);
    }

    if (still && world.stand) {
      settleStand(world.stand, state.closed);
      world.flock.away.fill(state.closed ? 1 : 0);
    }
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);

    if (now - last < FRAME) {
      return;
    }

    const step = clamp((now - last) / 1000, 0, 0.1);
    last = now;

    if (now - checkedAt > 1000) {
      checkedAt = now;
      check();
    }

    const world = showing && worlds.get(showing.city);

    if (world) {
      advance(world, step);
      draw();
    }
  };

  const fit = () => {
    const zoom = Math.min(MAX_ZOOM, window.devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth * zoom);
    canvas.height = Math.round(canvas.clientHeight * zoom);
    draw();
  };

  const observer = new ResizeObserver(fit);
  observer.observe(canvas);

  // Holding still, the light and the vendor still follow the hour
  const clock = still
    ? setInterval(() => {
        check();
        draw();
      }, 60_000)
    : undefined;

  if (!still) {
    request = requestAnimationFrame(tick);
  }

  const walkFrom = async (world: World, x: number) => {
    const seed = nextPerson;
    nextPerson += 1;
    const { outfit } = lookOf(world.city, seed);

    try {
      const wardrobe = await loadWardrobe(world.city, outfit);

      world.people.push({
        ...planTrip(world.city, seed, x, world.time),
        wardrobe,
      });
    } catch {
      // Offline: no one comes this time
    }
  };

  return {
    show: (next) => {
      showing = next;
      check();
      draw();
    },
    stop: () => {
      stopped = true;
      cancelAnimationFrame(request);
      clearInterval(clock);
      observer.disconnect();
    },
    walk: (screenX) => {
      const world = showing && worlds.get(showing.city);

      if (!world || world.asleep || still) {
        return;
      }

      const { view } = frameOf(canvas);
      const bounds = canvas.getBoundingClientRect();
      const across = (screenX - bounds.left) / bounds.width;
      const x = view.left + across * (view.right - view.left);
      void walkFrom(world, clamp(x, view.left + 20, view.right - 20));
    },
  };
};
