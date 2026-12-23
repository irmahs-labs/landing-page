import { CITIES } from "@/lib/cities";
import type { CityId } from "@/lib/cities";
import type { Weather } from "@/lib/weather";

import { airOf } from "./air";
import { loadCity, loadSheet, loadVendor } from "./art";
import {
  advanceBirds,
  drawFlyingFlock,
  drawPigeons,
  perchesIn,
  shadeReflections,
} from "./birds";
import type { Perches } from "./birds";
import { advanceBoats, drawBoats } from "./boats";
import { hourIn, weekdayIn } from "./clock";
import { isAsleep, isClosing, lightAt, skyColors } from "./daylight";
import { HALFWAY, setSail } from "./journey";
import type { Page, SkyLight, Voyage } from "./journey";
import {
  drawLampStrip,
  drawLanterns,
  drawLitBuildings,
  drawStreetLamps,
  lightBuildings,
  reflectQuay,
} from "./lights";
import { clamp, SCENE } from "./math";
import { advanceRiver, drawRiver, reflectSky } from "./river";
import { isNear, keepCaught, startle } from "./roosts";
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
import { createWorld, settleRiver } from "./world";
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
  /** Sends a pigeon off its roost, and says which; null if it just left */
  startle: (slot: number) => number | null;
  stop: () => void;
  /** Sends someone for a walk from a place on the screen */
  walk: (screenX: number) => void;
}

/** A pigeon on its feet, and where on the page */
export interface Sitting {
  height: number;
  /** One of the big ones close to us */
  near: boolean;
  slot: number;
  /** Its feet */
  x: number;
  y: number;
}

/** 25 frames a second is plenty for a scene behind the windows */
const FRAME = 40;
const MAX_ZOOM = 1.5;

/** Everything in its order, from the sky to the rain in front. */
const paint = (c: Context, world: World, view: View, perches: Perches) => {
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
    drawPigeons(c, world, perches, "far");
  }

  drawWinterBank(c, world);
  drawBenches(c, world.city);

  if (!asleep) {
    drawStand(c, world);
    drawPeople(c, world, view);
    drawBoats(c, world);
  }

  c.drawImage(art.foreground, 0, 0, SCENE.width, SCENE.height);

  if (!asleep) {
    drawPigeons(c, world, perches, "near");
  }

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

    if (!asleep) {
      shadeReflections(world, perches);
    }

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

  return {
    left,
    scale,
    top,
    view,
    /** From the scene's pixels to the page's */
    zoom: canvas.clientWidth / (view.right - view.left),
  };
};

/** What colours the clouds over a city */
const skyOver = ({ air, light }: Pick<World, "air" | "light">): SkyLight => {
  const [top = "", middle = "", horizon = ""] = skyColors(light, air);

  return [[top, middle, horizon], light.darkness];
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
    caught,
    clouds,
    ledge,
    onPigeons,
    onReady,
    preview = {},
    still,
  }: {
    /** The pigeons in the collection now, by their place in PIGEONS */
    caught: () => ReadonlySet<number>;
    /** An empty layer over the canvas, for the way between the cities */
    clouds: HTMLElement | null;
    /** Where on the page the near pigeons sit when the flowers don't show */
    ledge: () => Perches;
    /** Told of the pigeons to be caught each time one comes, goes or moves */
    onPigeons: (sitting: readonly Sitting[]) => void;
    onReady: () => void;
    preview?: Preview;
    still: boolean;
  }
): Riverfront | null => {
  const c = canvas.getContext("2d");

  if (!c) {
    return null;
  }

  const worlds = new Map<CityId, World>();
  const loading = new Set<string>();
  // How often each load failed in a row, and when to try it again
  const failures = new Map<string, { again: number; times: number }>();
  let showing: Showing | null = null;
  // The city on screen: the one left behind until the clouds hide it
  let shown: CityId | null = null;
  let voyage: Voyage | null = null;
  let stopped = false;
  let last = 0;
  let checkedAt = 0;
  let request = 0;
  let nextPerson = Math.floor(Math.random() * 60);
  // The ledge as last measured, and the pigeons last told of
  let shelf: Perches = [];
  let told = "[]";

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
    if (
      loading.has(name) ||
      performance.now() < (failures.get(name)?.again ?? 0)
    ) {
      return;
    }

    loading.add(name);

    try {
      await load();
      failures.delete(name);
    } catch {
      // Offline: what is there stays, and is tried again ever less often
      const times = (failures.get(name)?.times ?? 0) + 1;
      const wait = Math.min(60_000, 1000 * 2 ** times);
      failures.set(name, { again: performance.now() + wait, times });
    } finally {
      loading.delete(name);
    }
  };

  /** Tells the page which pigeons sit where, if that changed */
  const tell = (
    { asleep, birds, closed, flock }: World,
    { view, zoom }: Pick<ReturnType<typeof frameOf>, "view" | "zoom">,
    perches: Perches
  ) => {
    const out = !asleep && !closed && !voyage && birds.perched.length > 0;

    const sitting = (out ? perches : []).flatMap((perch, slot) =>
      perch &&
      flock.roosts[slot]?.away === 0 &&
      perch.x > view.left &&
      perch.x < view.right
        ? [
            {
              height: Math.round(perch.height * zoom),
              near: isNear(slot),
              slot,
              x: Math.round((perch.x - view.left) * zoom),
              y: Math.round((perch.y - view.top) * zoom),
            },
          ]
        : []
    );

    const news = JSON.stringify(sitting);

    if (news !== told) {
      told = news;
      onPigeons(sitting);
    }
  };

  const draw = () => {
    const world = shown && worlds.get(shown);

    if (!world || !canvas.width) {
      return;
    }

    const { left, scale, top, view, zoom } = frameOf(canvas);

    const perches = perchesIn(
      world.city,
      view,
      shelf.map(
        (perch) =>
          perch && {
            faces: perch.faces,
            height: perch.height / zoom,
            x: view.left + perch.x / zoom,
            y: view.top + perch.y / zoom,
          }
      )
    );

    c.setTransform(scale, 0, 0, scale, left, top);
    paint(c, world, view, perches);
    tell(world, { view, zoom }, perches);
  };

  /** The canvas on the page, for the clouds over it */
  const pageNow = (): Page => ({
    height: canvas.clientHeight,
    scale: Math.max(
      canvas.clientWidth / SCENE.width,
      canvas.clientHeight / SCENE.height
    ),
    width: canvas.clientWidth,
  });

  /** Where the clouds are to go: on, back, or halfway to wait */
  const goalOf = ({ to }: Voyage, city: CityId) => {
    if (city !== to) {
      return 0;
    }

    if (worlds.has(city)) {
      return 1;
    }

    // A city that won't load isn't worth waiting for in the clouds
    return (failures.get(city)?.times ?? 0) > 1 ? 0 : HALFWAY;
  };

  /** Off to the city asked for, through the clouds if they can be shown */
  const leave = (next: Showing) => {
    const world = shown && worlds.get(shown);

    if (still || !clouds || !shown || !world || !canvas.width) {
      shown = next.city;

      return;
    }

    if (worlds.has(next.city) || !failures.has(next.city)) {
      voyage = setSail(clouds, {
        colors: [skyOver(world), skyOver(nowIn(next).state)],
        from: shown,
        page: pageNow(),
        to: next.city,
      });
      voyage.aim(goalOf(voyage, next.city));
    }
  };

  /** Keeps the way to the city asked for; true once another one is shown */
  const travel = () => {
    if (!showing) {
      return false;
    }

    const before = shown;

    if (!voyage) {
      if (shown !== showing.city) {
        leave(showing);
      }

      return shown !== before;
    }

    const goal = goalOf(voyage, showing.city);
    voyage.aim(goal);

    if (goal !== HALFWAY && (voyage.hides() || voyage.arrived())) {
      shown = goal === 1 ? voyage.to : voyage.from;
    }

    if (voyage.arrived()) {
      voyage.end();
      voyage = null;
    }

    return shown !== before;
  };

  const openCity = (city: CityId) =>
    once(city, async () => {
      const [art, flight] = await Promise.all([
        loadCity(city),
        loadSheet("flight"),
      ]);

      if (stopped) {
        return;
      }

      if (showing && !worlds.has(city)) {
        const { state } = nowIn({ ...showing, city });
        const world = createWorld(city, art, { flight, perched: [] }, state);

        // Slow work, better done before the clouds open on it
        if (state.light.lamps) {
          lightBuildings(world);
        }

        worlds.set(city, world);
      }

      check();
      draw();
      onReady();
    });

  /** The pigeons on their feet: a big sheet, which nothing else waits for */
  const openRoosts = (world: World) =>
    once("pigeons", async () => {
      world.birds.perched = await loadSheet("pigeons");

      if (!stopped) {
        draw();
      }
    });

  const openStand = (world: World, day: number) =>
    once(`${world.city}-${day}`, async () => {
      const art = await loadVendor(world.city, day);

      if (art && !stopped) {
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

    shelf = ledge();
    const world = worlds.get(showing.city);

    if (!world) {
      void openCity(showing.city);

      return;
    }

    const { day, state } = nowIn(showing);
    Object.assign(world, state);
    keepCaught(world.flock, caught(), world.time);

    if (world.stand?.day !== day) {
      void openStand(world, day);
    }

    if (!world.closed && world.birds.perched.length === 0) {
      void openRoosts(world);
    }

    if (still) {
      settleRiver(world);

      if (world.stand) {
        settleStand(world.stand, state.closed);
      }
    }
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);

    // The city changes the moment the clouds hide it
    const changed = travel();

    if (!changed && now - last < FRAME) {
      return;
    }

    const step = clamp((now - last) / 1000, 0, 0.1);
    last = now;

    if (now - checkedAt > 1000) {
      checkedAt = now;
      check();
    }

    const world = shown && worlds.get(shown);

    if (world) {
      advance(world, step);

      // Nobody sees it behind the clouds
      if (changed || !voyage?.hides()) {
        draw();
      }
    }
  };

  const fit = () => {
    const zoom = Math.min(MAX_ZOOM, window.devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth * zoom);
    canvas.height = Math.round(canvas.clientHeight * zoom);
    voyage?.fit(pageNow());
    shelf = ledge();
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
      travel();
      check();
      draw();
    },
    startle: (slot) => {
      const world = shown && worlds.get(shown);
      const roost = world ? world.flock.roosts[slot] : undefined;

      if (!world || !roost || roost.away > 0) {
        return null;
      }

      startle(roost, world.time);

      if (still) {
        roost.away = 1;
        draw();
      }

      return roost.bird;
    },
    stop: () => {
      stopped = true;
      cancelAnimationFrame(request);
      clearInterval(clock);
      observer.disconnect();
      voyage?.end();
    },
    walk: (screenX) => {
      const world = shown && worlds.get(shown);

      if (!world || voyage || world.asleep || still) {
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
