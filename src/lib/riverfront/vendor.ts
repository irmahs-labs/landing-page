import type { CityId } from "@/lib/cities";

import type { VendorArt } from "./art";
import { drawStanding, drawWalking, rigOf, stepAt } from "./gait";
import type { Walker } from "./gait";
import { bulbsOf, drawStallLights } from "./lights";
import { clamp } from "./math";
import { REST } from "./world";
import type { Context, Stand, World } from "./world";

export const PERSON = 39;

/** Where the vendor stands, and the ground under everyone's feet */
export const VENDOR_X = 824;
export const groundOf = (city: CityId) => (city === "paris" ? 694 : 691);

const SKIN = "#bf865a";

/** Far enough along the bank to be out of sight on any screen */
const OUT_OF_SIGHT = 950;
const ROAD = 1040;

const SUNDAY = 6;

/** Phnom Penh's Wednesday gallery is a booth with a shutter */
const isGallery = (city: CityId, day: number) =>
  city === "phnom-penh" && day === 2;

/** Thursday's coffee leaves the other way from the other vehicles. */
const isCoffee = (day: number) => day === 3;

/** The day's vendor, still on the way: the bank starts out empty. */
export const createStand = (art: VendorArt, day: number): Stand => ({
  art,
  board: 1,
  day,
  offset: 0,
  phase: "away",
  saleAt: null,
  shutter: 1,
  walk: 0,
  x: OUT_OF_SIGHT,
});

/** Puts the vendor straight in their place, for when nothing moves. */
export const settleStand = (stand: Stand, closed: boolean) => {
  Object.assign(stand, {
    board: closed ? 1 : 0,
    offset: 0,
    phase: closed ? "away" : "selling",
    shutter: closed ? 1 : 0,
    walk: 0,
    x: closed && !stand.art.driver ? OUT_OF_SIGHT : 0,
  } satisfies Partial<Stand>);
};

/** Someone is there to buy from. */
export const isSelling = ({ closed, stand }: World) => {
  if (closed || !stand) {
    return false;
  }

  return stand.art.driver
    ? stand.phase === "selling"
    : stand.x === 0 && stand.offset === 0 && !stand.shutter;
};

const approach = (from: number, to: number, most: number) =>
  from + clamp(to - from, -most, most);

const vendorWalker = (city: CityId, { art, day }: Stand): Walker => ({
  art: art.person,
  city,
  index: day,
  skin: SKIN,
  wear: "vendor",
});

// ── Stalls pushed along the bank ──

/** The side of the stall the vendor pushes from when they arrive */
const gripOf = (city: CityId, day: number) => bulbsOf(city, day)[1] + 12;

/** Now and then the vendor steps away from the stall, and back. */
const strollAt = (time: number) => {
  const phase = time % 42;

  if (phase < 6) {
    return -100 * (1 - phase / 6);
  }

  return phase > 36 ? (-100 * (phase - 36)) / 6 : 0;
};

const advanceShutter = (stand: Stand, { closed, step }: World) => {
  if (stand.x > 0) {
    stand.shutter = 1;
  } else if (!closed || stand.offset === 0) {
    stand.shutter = clamp(stand.shutter + (closed ? 1 : -1) * step * 0.74);
  }
};

export const advanceStall = (stand: Stand, world: World) => {
  const { city, closed, step, time } = world;
  const gallery = isGallery(city, stand.day);
  const grip = gripOf(city, stand.day);

  if (gallery) {
    advanceShutter(stand, world);
  } else {
    stand.shutter = 0;
  }

  let target = strollAt(time);

  if (closed || (stand.x === 0 && stand.shutter)) {
    target = 0;
  } else if (stand.x > 0) {
    target = grip;
  }

  // Out of sight, they are already on the right side of the stall
  stand.offset =
    stand.x >= OUT_OF_SIGHT
      ? target
      : approach(stand.offset, target, step * 44);

  if (stand.offset !== target) {
    return;
  }

  if (!closed) {
    stand.x = Math.max(0, stand.x - step * 42);
  } else if (!gallery || stand.shutter === 1) {
    stand.x = Math.min(OUT_OF_SIGHT, stand.x + step * 38);
  }
};

const drawShutter = (c: Context, shut: number, width: number, up: number) => {
  const edge = 77 + 167 * shut;
  c.save();
  c.translate(0, -up);
  c.scale(width / 512, up / 384);
  c.fillStyle = "#44331c";
  c.fillRect(219, 77, 205, edge - 77);

  for (let row = 77; row < edge; row += 13) {
    c.fillStyle = "#996133";
    c.fillRect(220, row, 203, Math.min(11, edge - row));
    c.fillStyle = "#d69c51";
    c.fillRect(220, row, 203, Math.min(2, edge - row));
  }

  c.fillStyle = "#572513";
  c.fillRect(218, edge - 5, 207, 7);
  c.fillStyle = "#c2c9ce";
  c.fillRect(300, edge - 5, 45, 5);
  c.restore();
};

/** How far into handing something over, 0 to 1 and back */
const handoffAt = ({ saleAt }: Stand, time: number) =>
  saleAt === null ? 0 : Math.max(0, 1 - Math.abs(time - saleAt - 3.1) / 1.1);

/** Turned to a customer, for as long as they stay */
export const isServing = ({ saleAt }: Stand, time: number) =>
  saleAt !== null && time - saleAt < REST;

/** Standing by the stall: swaying a little, or serving a customer. */
const drawAtWork = (c: Context, walker: Walker, stand: Stand, time: number) => {
  const music = stand.day === SUNDAY;
  const beat = Math.sin(time * (music ? 4 : 2.5));

  if (isServing(stand, time)) {
    c.translate(-5 * handoffAt(stand, time), 0);
    c.scale(-1, 1);
  }

  c.transform(1, 0, beat * (music ? 0.052 : 0.023), 1 + 0.018 * beat, 0, 0);
  drawStanding(c, walker, PERSON);
};

const drawStall = (c: Context, world: World, stand: Stand) => {
  if (stand.x >= OUT_OF_SIGHT) {
    return;
  }

  const { city, closed, time } = world;
  const walker = vendorWalker(city, stand);
  const rig = rigOf(walker);
  const { person, stall } = stand.art;
  const scale = PERSON / rig.height;
  const width = person.width * scale;
  const height = person.height * scale;
  const waist = rig.pivot * scale;
  const below = (person.height - rig.base - 1) * scale;
  const grip = gripOf(city, stand.day);
  const { offset, x } = stand;
  const music = stand.day === SUNDAY;
  const pushing = x > 0 && (offset === 0 || offset === grip);
  const moving = offset !== 0 || x > 0;
  const behind = offset > 0 && offset < grip;

  const drawBooth = () => {
    c.drawImage(stall, 0, -height, width, height);

    if (isGallery(city, stand.day) && stand.shutter) {
      drawShutter(c, stand.shutter, width, height);
    }
  };

  c.save();
  c.translate(VENDOR_X + x - waist, groundOf(city) + below);

  if (pushing && !music) {
    c.fillStyle = "#54342a";
    c.fillRect(waist + (offset ? offset - 29 : 6), -below - 17, 23, 2);
  }

  if (!behind) {
    drawBooth();
  }

  c.save();
  c.translate(offset + waist, -below);

  if (moving) {
    // Towards the stall's place when they arrive, away when they leave
    const arriving = pushing && !closed;
    const strolling = !pushing && offset < 0 && time % 42 > 36;
    const direction = arriving || strolling ? -1 : 1;
    c.scale(direction, 1);
    drawWalking(
      c,
      walker,
      PERSON,
      stepAt(x + offset, PERSON, direction, stand.day)
    );
  } else {
    drawAtWork(c, walker, stand, time);
  }

  c.restore();

  if (behind) {
    drawBooth();
  }

  if (music && !moving) {
    c.font = "bold 10px sans-serif";
    c.fillStyle = "#ffedcd";
    c.fillText(
      "♪",
      12 + 2 * Math.sin(time * 4),
      3 - height - ((time * 4) % 12)
    );
  }

  c.restore();
};

// ── Trucks and sidecars, driven away ──

interface Vehicle {
  /** Where the driver gets in, from the vendor's spot */
  door: number;
  ground: number;
  left: number;
  scale: number;
  sign: -1 | 1;
}

const vehicleOf = (city: CityId, day: number): Vehicle => {
  if (isCoffee(day)) {
    const scale = 112 / 512;

    return { door: 45, ground: 250, left: 45 - 330 * scale, scale, sign: 1 };
  }

  const paris = city === "paris";
  const scale = (paris ? 132 : 102) / 512;
  const paintedSeat = day === 4 ? 202 : 157;
  const seat = paris ? 148 : paintedSeat;

  return {
    door: 31,
    ground: paris ? 246 : 354,
    left: 31 - seat * scale,
    scale,
    sign: -1,
  };
};

const boardOrStay = (stand: Stand, door: number, { closed, step }: World) => {
  if (closed) {
    stand.walk = Math.min(door, stand.walk + step * 35);

    if (stand.walk === door) {
      stand.phase = "boarding";
      stand.board = Math.min(1, stand.board + step / 0.7);
    }

    if (stand.board === 1) {
      stand.phase = "departing";
    }

    return;
  }

  stand.board = Math.max(0, stand.board - step / 0.7);

  if (!stand.board) {
    stand.walk = Math.max(0, stand.walk - step * 35);
  }

  if (!stand.board && !stand.walk) {
    stand.phase = "selling";
  }
};

/** Slow to set off and to stop, quicker on the road */
const pace = (distance: number) => Math.min(128, 26 + distance * 1.6);

export const advanceVehicle = (stand: Stand, world: World) => {
  const { city, closed, step } = world;
  const { door } = vehicleOf(city, stand.day);

  switch (stand.phase) {
    case "selling": {
      if (closed) {
        stand.phase = "walking";
        stand.saleAt = null;
      }

      break;
    }

    case "walking":
    case "boarding": {
      boardOrStay(stand, door, world);

      break;
    }

    case "departing": {
      stand.x += step * pace(stand.x);

      if (stand.x >= ROAD) {
        stand.phase = "away";
      }

      break;
    }

    case "away": {
      if (!closed) {
        stand.phase = "returning";
        stand.x = -ROAD;
        stand.walk = door;
        stand.board = 1;
      }

      break;
    }

    default: {
      if (closed) {
        stand.phase = "departing";

        break;
      }

      stand.x = Math.min(0, stand.x + step * pace(-stand.x));

      if (!stand.x) {
        stand.phase = "boarding";
      }
    }
  }
};

const drawVehicle = (c: Context, world: World, stand: Stand) => {
  const { driver, stall } = stand.art;

  if (stand.phase === "away" || !driver) {
    return;
  }

  const { city, closed, time } = world;
  const { ground, left, scale, sign } = vehicleOf(city, stand.day);
  const width = 512 * scale;
  c.save();
  c.translate(VENDOR_X + sign * stand.x, groundOf(city));

  const draw = (art: typeof stall) =>
    c.drawImage(
      art,
      left,
      -ground * scale,
      width,
      (stall.height * width) / stall.width
    );

  draw(stall);

  if (stand.board) {
    c.save();
    c.globalAlpha = clamp((stand.board - 0.3) / 0.4);
    c.translate(0, 4 * (1 - stand.board));
    draw(driver);
    c.restore();
  }

  if (stand.board < 1) {
    const walker = vendorWalker(city, stand);
    const selling = stand.phase === "selling";
    const handoff = selling ? handoffAt(stand, time) : 0;
    c.translate(stand.walk - 5 * handoff, -6 * stand.board);
    c.globalAlpha = clamp((0.7 - stand.board) / 0.4);
    c.scale(selling || !closed ? -1 : 1, 1);

    if (selling || stand.board) {
      c.rotate(0.06 * handoff);
      c.scale(1, 1 + 0.013 * Math.sin(time * 2.7));
      drawStanding(c, walker, PERSON);
    } else {
      drawWalking(
        c,
        walker,
        PERSON,
        stepAt(stand.walk, PERSON, closed ? 1 : -1, stand.day)
      );
    }
  }

  c.restore();
};

/** Moves the vendor on: arriving, selling, or packing up and leaving. */
export const advanceStand = (world: World) => {
  const { stand } = world;

  if (!stand) {
    return;
  }

  if (stand.art.driver) {
    advanceVehicle(stand, world);
  } else {
    advanceStall(stand, world);
  }
};

export const drawStand = (c: Context, world: World) => {
  const { stand } = world;

  if (!stand) {
    return;
  }

  if (stand.art.driver) {
    drawVehicle(c, world, stand);
  } else {
    drawStall(c, world, stand);
  }
};

/** The stall's bulbs, once it is open; a musician has none. */
export const lightStand = (c: Context, world: World) => {
  if (world.stand && world.stand.day !== SUNDAY && isSelling(world)) {
    drawStallLights(c, world, world.stand.day, VENDOR_X);
  }
};
