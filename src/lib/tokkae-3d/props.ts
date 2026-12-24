import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  MeshBasicMaterial,
  OctahedronGeometry,
  SplineCurve,
  TorusGeometry,
  Vector2,
} from "three";
import type { BufferGeometry, Material, Object3D } from "three";

import type { MoodId } from "@/lib/moods";
import { PALETTE } from "@/lib/tokkae";

import { loopAt, STORM_SECONDS, STRIKES_AT } from "./motions";
import { add, BALL, cutOut, group, heart, vinyl } from "./parts";
import type { Vec } from "./parts";

/** Something of a mood's own, round Tokkae, and where it is at a time */
export interface Prop {
  group: Group;
  move: (t: number) => void;
}

type Build = (into: Group) => (t: number) => void;

/** The same number for the same i, anywhere from 0 to 1 */
export const chance = (i: number) => {
  const n = Math.sin(i * 12.9898) * 43_758.5453;

  return n - Math.floor(n);
};

/** In and out again, over a life from 0 to 1 */
const grown = (life: number) => Math.min(1, life * 6, (1 - life) * 5) + 0.001;

/** Many of one thing, each at its own point of the same life */
const many = (
  into: Object3D,
  n: number,
  make: (one: Group, i: number) => void
) =>
  Array.from({ length: n }, (_, i) => {
    const one = group(into, 0, 0, 0);
    make(one, i);

    return one;
  });

const plain = (
  into: Object3D,
  geometry: BufferGeometry,
  material: Material
) => {
  const mesh = add(into, geometry, material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  return mesh;
};

const cloud = (into: Object3D, hex: string) => {
  const fluff = vinyl(hex, { clearcoat: 0, roughness: 0.9 });

  for (const [x, y, z, size] of [
    [-0.55, 0, 0, 0.3],
    [-0.18, 0.14, 0.05, 0.42],
    [0.28, 0.08, 0, 0.38],
    [0.64, -0.02, 0.04, 0.26],
    [0.05, -0.08, 0.16, 0.34],
  ] as const) {
    add(into, BALL, fluff, [x, y, z], [size * 1.1, size * 0.85, size * 0.9]);
  }
};

const hearts: Build = (into) => {
  const cut = heart();
  const reds = [vinyl(PALETTE.r), vinyl("#f59aa0"), vinyl("#d8453f")] as const;

  const all = many(into, 28, (one, i) => {
    plain(one, cut, reds[i % 3] ?? reds[0]);
  });

  return (t) => {
    for (const [i, one] of all.entries()) {
      const life = loopAt(t * 0.24 + i / all.length, 1);
      const side = i % 2 ? 1 : -1;
      const x = side * (1 + chance(i) * 1.7);
      one.position.set(
        x + Math.sin(life * 7 + i) * 0.16,
        0.2 + life * 3.6,
        i % 3 ? -0.9 : 0.5
      );
      one.scale.setScalar(grown(life) * (0.12 + chance(i + 20) * 0.15));
      one.rotation.set(
        0,
        Math.sin(life * 6 + i) * 0.6,
        Math.sin(life * 8 + i) * 0.25
      );
    }
  };
};

/** Balloons on their strings, round ones and hearts */
const balloons: Build = (into) => {
  const red = vinyl("#e5483f", { clearcoat: 0.9, roughness: 0.2 });
  const pink = vinyl("#f58ea0", { clearcoat: 0.9, roughness: 0.2 });
  const line = vinyl("#8b6a6a");
  const string = new CylinderGeometry(0.008, 0.008, 0.85, 6);
  const knot = new ConeGeometry(0.06, 0.09, 12);
  const big = heart();

  const all = many(into, 7, (one, i) => {
    const colour = i % 2 ? pink : red;

    if (i % 3 === 1) {
      plain(one, big, colour).scale.setScalar(0.34);
    } else {
      plain(one, BALL, colour).scale.set(0.31, 0.37, 0.31);
    }

    plain(one, knot, colour).position.y = -0.39;
    plain(one, string, line).position.y = -0.84;
  });

  return (t) => {
    for (const [i, one] of all.entries()) {
      const life = loopAt(t * 0.085 + i / all.length, 1);
      const side = i % 2 ? 1 : -1;
      one.position.set(
        side * (1.5 + chance(i + 7) * 0.95) + Math.sin(t * 0.8 + i * 2) * 0.12,
        -1 + life * 6,
        -1.3
      );
      one.rotation.z = Math.sin(t * 0.9 + i) * 0.09;
    }
  };
};

/** Something with two wings that beat, flying the way it looks, to the right */
const winged = (one: Group, wing: (side: Group) => void) =>
  ([-1, 1] as const).map((side) => {
    const hinge = group(one, 0, 0, side * 0.03);
    // Both are drawn away from the hinge, one of them the other way round
    hinge.scale.z = side;
    wing(hinge);

    return { hinge, side };
  });

const redBirds: Build = (into) => {
  const red = vinyl("#d93a34");
  const deep = vinyl("#a92a2b");
  const gold = vinyl(PALETTE.O);
  const dark = vinyl("#1d2822");
  const beak = new ConeGeometry(0.05, 0.13, 10);
  const wings: ReturnType<typeof winged>[] = [];

  const all = many(into, 5, (one) => {
    plain(one, BALL, red).scale.set(0.24, 0.15, 0.15);
    const head = plain(one, BALL, red);
    head.position.set(0.22, 0.1, 0);
    head.scale.setScalar(0.115);
    const nib = plain(one, beak, gold);
    nib.position.set(0.36, 0.09, 0);
    nib.rotation.z = -Math.PI / 2;
    const tail = plain(one, BALL, deep);
    tail.position.set(-0.3, 0.04, 0);
    tail.scale.set(0.17, 0.03, 0.08);
    tail.rotation.z = -0.25;

    for (const z of [-0.085, 0.085]) {
      const eye = plain(one, BALL, dark);
      eye.position.set(0.27, 0.13, z);
      eye.scale.setScalar(0.022);
    }

    wings.push(
      winged(one, (side) => {
        const feather = plain(side, BALL, deep);
        feather.position.set(-0.03, 0.05, 0.2);
        feather.scale.set(0.12, 0.022, 0.22);
      })
    );
  });

  return (t) => {
    for (const [i, one] of all.entries()) {
      const life = loopAt(t * 0.16 + i * 0.22, 1);
      const way = i % 2 ? -1 : 1;
      one.position.set(
        way * (life * 7.6 - 3.8),
        2.5 + (i % 3) * 0.42 + Math.sin(t * 1.6 + i * 2) * 0.16,
        i % 2 ? -1 : 0.75
      );
      one.rotation.set(
        0,
        way === 1 ? 0 : Math.PI,
        Math.cos(t * 1.6 + i * 2) * 0.12
      );

      for (const { hinge, side } of wings[i] ?? []) {
        hinge.rotation.x = side * -Math.sin(t * 15 + i) * 0.8;
      }
    }
  };
};

const butterflies: Build = (into) => {
  const colours = [
    "#f0893e",
    "#b98be0",
    "#f277a0",
    "#f2b93a",
    "#5a9be0",
    "#ffffff",
  ];

  const dark = vinyl("#3b3a45");
  const wings: ReturnType<typeof winged>[] = [];

  const all = many(into, 6, (one, i) => {
    const colour = vinyl(colours[i] ?? "#ffffff", { side: DoubleSide });
    plain(one, BALL, dark).scale.set(0.13, 0.024, 0.024);
    wings.push(
      winged(one, (side) => {
        const front = plain(side, BALL, colour);
        front.position.set(0.07, 0, 0.13);
        front.scale.set(0.115, 0.012, 0.13);
        const back = plain(side, BALL, colour);
        back.position.set(-0.08, 0, 0.1);
        back.scale.set(0.085, 0.012, 0.095);
      })
    );
  });

  return (t) => {
    for (const [i, one] of all.entries()) {
      const side = i % 2 ? 1 : -1;
      const round = t * (0.55 + chance(i) * 0.3) * side + i * 1.7;
      one.position.set(
        side * (1.5 + chance(i + 4) * 0.35) + Math.cos(round) * 0.55,
        0.9 + (i / all.length) * 2 + Math.sin(round * 2.3) * 0.28,
        0.35 + Math.sin(round) * 0.4
      );
      // Tipped to us, so the wings show
      one.rotation.set(0.85, -round - (side * Math.PI) / 2, 0, "XYZ");
      one.scale.setScalar(1.35);

      for (const { hinge, side: half } of wings[i] ?? []) {
        hinge.rotation.x = half * -(0.35 + Math.sin(t * 13 + i * 2) * 0.75);
      }
    }
  };
};

const rainbow: Build = (into) => {
  const bands = [PALETTE.r, "#f0a35e", PALETTE.O, "#8cc56a", PALETTE.w];

  // Two of them, the second paler and the other way round, as in the sky
  for (const [i, hex] of bands.entries()) {
    const near = new TorusGeometry(2.75 - i * 0.16, 0.083, 12, 72, Math.PI);
    plain(into, near, vinyl(hex)).position.set(0, -0.1, -1.6);
    const far = new TorusGeometry(3.2 + i * 0.1, 0.052, 10, 72, Math.PI);
    const pale = vinyl(hex, { opacity: 0.45, transparent: true });
    plain(into, far, pale).position.set(0, -0.1, -1.75);
  }

  const star = new OctahedronGeometry(1);

  const gold = vinyl(PALETTE.O, {
    emissive: "#e0a63a",
    emissiveIntensity: 0.4,
  });

  const stars = many(into, 7, (one) => {
    plain(one, star, gold).scale.set(0.35, 1, 0.35);
    plain(one, star, gold).scale.set(1, 0.35, 0.35);
  });

  return (t) => {
    for (const [i, one] of stars.entries()) {
      const turn = t * 0.45 + i / stars.length;
      const life = loopAt(turn, 1);
      // Somewhere else each time
      const spot = i + Math.floor(turn) * 7;
      const side = i % 2 ? 1 : -1;
      one.position.set(
        side * (1.2 + chance(spot) * 1.1),
        0.5 + chance(spot + 40) * 2.4,
        0.2
      );
      one.scale.setScalar(Math.sin(life * Math.PI) * 0.2 + 0.001);
      one.rotation.z = life * 1.2;
    }
  };
};

const BOLT = [
  [0.1, 1],
  [-0.34, -0.08],
  [-0.04, -0.08],
  [-0.16, -1],
  [0.36, 0.2],
  [0.05, 0.2],
  [0.34, 1],
] as const;

/** Thunderclouds on both sides, and lightning from one, then the other */
const storm: Build = (into) => {
  const clouds = many(into, 2, (one) => cloud(one, "#4d525e"));

  const bolt = plain(
    into,
    cutOut(BOLT, 0.12, 0.03),
    new MeshBasicMaterial({ color: "#ffd84f" })
  );

  const hot = new MeshBasicMaterial({ color: "#ffd84f" });
  const bit = new BoxGeometry(0.09, 0.09, 0.09);

  const sparks = many(into, 8, (one) => {
    plain(one, bit, hot);
  });

  return (t) => {
    const at = loopAt(t, STORM_SECONDS);
    const since = (at - STRIKES_AT) * STORM_SECONDS;
    const isThere = since >= 0 && since < 0.45;
    const side = Math.floor(t / STORM_SECONDS) % 2 ? 1 : -1;

    for (const [i, one] of clouds.entries()) {
      const of = i ? 1 : -1;
      const shake = isThere && of === side ? Math.sin(t * 60) * 0.06 : 0;
      one.position.set(
        of * 1.85 + shake + Math.sin(t + i * 2) * 0.06,
        3.2,
        -0.5
      );
      one.scale.setScalar(1.12);
    }

    // It flickers once
    bolt.visible = isThere && Math.floor(since * 14) !== 2;
    bolt.position.set(side * 1.85, 1.55, -0.4);
    bolt.scale.set(side * 1.1, 1.35, 1);

    for (const [i, one] of sparks.entries()) {
      const life = since / 0.6;
      const far = (chance(i) - 0.5) * 2;
      one.visible = life > 0 && life < 1;
      one.position.set(
        side * 1.85 + far * life,
        0.1 + (1.2 + chance(i + 9)) * 2.2 * life * (1 - life),
        0.1
      );
      one.rotation.set(t * 9 + i, t * 7, 0);
    }
  };
};

/** A flame, one high and pointed: across, then up */
const FLAME = [
  [0, 0],
  [0.24, 0.1],
  [0.3, 0.26],
  [0.24, 0.48],
  [0.12, 0.74],
  [0, 1],
] as const;

const fire: Build = (into) => {
  const tongue = new LatheGeometry(
    new SplineCurve(FLAME.map(([x, y]) => new Vector2(x, y)))
      .getPoints(20)
      .map(({ x, y }) => new Vector2(Math.max(0, x), y)),
    16
  );

  const outer = new MeshBasicMaterial({ color: "#ee5a3c" });
  const inner = new MeshBasicMaterial({ color: "#f9bd4a" });

  const flames = many(into, 19, (one) => {
    plain(one, tongue, outer).scale.set(0.95, 1.25, 0.6);
    const core = plain(one, tongue, inner);
    core.scale.set(0.5, 0.72, 0.4);
    core.position.z = 0.16;
  });

  const embers = many(into, 9, (one, i) => {
    plain(one, BALL, i % 2 ? inner : outer).scale.setScalar(0.045);
  });

  return (t) => {
    for (const [i, one] of flames.entries()) {
      const across = (i / (flames.length - 1)) * 2 - 1;

      const flicker =
        Math.sin(t * 9 + i * 2.1) * 0.2 + Math.sin(t * 15.3 + i * 4.7) * 0.13;

      const edge = 0.85 + Math.abs(across) * 0.75;
      one.position.set(across * 2.9, -0.15, -0.8 + Math.abs(across) * 0.3);
      one.scale.set(1, edge * (1.15 + flicker), 1);
      one.rotation.z = Math.sin(t * 6 + i) * 0.1;
    }

    for (const [i, one] of embers.entries()) {
      const life = loopAt(t * 0.8 + chance(i), 1);
      const side = i % 2 ? 1 : -1;
      one.position.set(
        side * (0.9 + chance(i + 5) * 1.9) + Math.sin(life * 9 + i) * 0.1,
        0.8 + life * 2.4,
        -0.2
      );
      one.scale.setScalar(grown(life));
    }
  };
};

const SOOT = { clearcoat: 0, envMapIntensity: 0.25, roughness: 1 };

/** Black smoke that hangs over her head, always turning over itself */
const smoke: Build = (into) => {
  const greys = [
    vinyl("#23262b", SOOT),
    vinyl("#33373e", SOOT),
    vinyl("#15171a", SOOT),
  ] as const;

  const puffs = many(into, 15, (one, i) => {
    plain(one, BALL, greys[i % 3] ?? greys[0]);
  });

  const wisps = many(into, 6, (one, i) => {
    plain(one, BALL, greys[i % 3] ?? greys[0]);
  });

  return (t) => {
    for (const [i, one] of puffs.entries()) {
      const across = (i / (puffs.length - 1)) * 2 - 1;
      const round = t * (0.5 + chance(i) * 0.4) + i * 2.4;
      const size = 0.3 + chance(i + 2) * 0.16 - Math.abs(across) * 0.12;
      one.position.set(
        across * 1.15 + Math.cos(round) * 0.1,
        3.38 + Math.sin(round) * 0.08 + chance(i + 11) * 0.12,
        Math.sin(i * 2.4) * 0.35
      );
      one.scale.setScalar(size * (1 + Math.sin(round * 1.7) * 0.12));
    }

    // Trailing away from it
    for (const [i, one] of wisps.entries()) {
      const life = loopAt(t * 0.22 + i / wisps.length, 1);
      const side = i % 2 ? 1 : -1;
      one.position.set(
        side * (0.9 + life * 1.1),
        3.35 - Math.sin(life * 3) * 0.22,
        0.1
      );
      one.scale.setScalar(Math.sin(life * Math.PI) * 0.2 + 0.001);
    }
  };
};

const drop = (one: Group, water: Material, size: number) => {
  const mesh = plain(one, BALL, water);
  mesh.scale.set(size * 0.5, size, size * 0.5);
};

const RAINDROPS = 96;

/** Rain all over, and where it lands, rings */
const rain: Build = (into) => {
  const water = vinyl("#4f83c4", { roughness: 0.15 });
  const drops = many(into, RAINDROPS, (one) => drop(one, water, 0.115));
  const ring = new TorusGeometry(1, 0.05, 6, 28);

  const rings = many(into, 10, (one) => {
    plain(one, ring, water).rotation.x = Math.PI / 2;
  });

  return (t) => {
    for (const [i, one] of drops.entries()) {
      const life = loopAt(t * (1.25 + chance(i + 70) * 0.3) + chance(i), 1);
      const across = (i / RAINDROPS) * 7.4 - 3.7;
      // Behind her, or beside her and nearer, so her face stays clear
      const isNear = i % 2 === 1 && Math.abs(across) > 1.35;
      one.position.set(
        across,
        4 - life * 4.2,
        isNear ? 0.9 : -1 - chance(i + 30)
      );
    }

    for (const [i, one] of rings.entries()) {
      const turn = t * 1.3 + chance(i);
      const spot = i + Math.floor(turn) * 10;
      const life = loopAt(turn, 1);
      const a = chance(spot) * Math.PI * 2;
      const far = 0.95 + chance(spot + 50) * 0.75;
      one.position.set(Math.cos(a) * far, 0.03, Math.sin(a) * far);
      one.scale.set(
        life * 0.2 + 0.01,
        (1 - life) * 0.6 + 0.01,
        life * 0.2 + 0.01
      );
    }
  };
};

const tears: Build = (into) => {
  const water = vinyl("#6f9fd4", { roughness: 0.12 });
  const drops = many(into, 12, (one) => drop(one, water, 0.105));

  const puddles = many(into, 2, (one) => {
    plain(one, BALL, water).scale.set(0.6, 0.035, 0.4);
  });

  return (t) => {
    for (const [i, one] of drops.entries()) {
      const life = loopAt(t * 0.85 + i / drops.length, 1);
      const side = i % 2 ? 1 : -1;
      const far = 0.62 + chance(i) * 0.5;
      // Out of the eye, over the cheek, and down
      one.position.set(
        side * (0.6 + life * far * 1.15),
        2.05 + life * 1.1 - life * life * 3.1,
        0.95 + life * 0.15
      );
      one.scale.setScalar(Math.min(1, life * 7, (1 - life) * 9) + 0.001);
      one.rotation.z = side * (0.7 - life * 0.6);
    }

    for (const [i, one] of puddles.entries()) {
      const side = i ? 1 : -1;
      const size = 0.75 + Math.sin(t * 2 + i) * 0.06;
      one.position.set(side * 1.32, 0.02, 0.95);
      one.scale.set(size, 1, size);
    }
  };
};

const BUILDS: Record<MoodId, readonly Build[]> = {
  angry: [fire, storm],
  default: [],
  happy: [rainbow, butterflies],
  love: [hearts, balloons, redBirds],
  sad: [rain, smoke, tears],
};

/** The two colours of the notes in each mood */
const NOTES: Record<MoodId, readonly [string, string]> = {
  angry: [PALETTE.r, "#a83f36"],
  default: [PALETTE.w, PALETTE.r],
  happy: ["#e5a83f", PALETTE.w],
  love: [PALETTE.r, "#f59aa0"],
  sad: ["#4a5a6b", "#4a5a6b"],
};

const stem = new CylinderGeometry(0.02, 0.02, 0.36, 10);

/** Notes that rise from the mic, or sink when the song is low */
const notes = (into: Group, mood: MoodId) => {
  const isLow = mood === "sad";
  const colours = NOTES[mood].map((hex) => vinyl(hex));

  const all = many(into, 3, (one, i) => {
    const colour = colours[i % 2];

    if (colour) {
      const dot = plain(one, BALL, colour);
      dot.scale.set(0.115, 0.085, 0.07);
      dot.rotation.z = 0.4;
      plain(one, stem, colour).position.set(0.09, 0.19, 0);
      const flag = plain(one, BALL, colour);
      flag.position.set(0.155, 0.33, 0);
      flag.scale.set(0.09, 0.034, 0.028);
      flag.rotation.z = -0.7;
    }
  });

  return (t: number) => {
    for (const [i, one] of all.entries()) {
      const life = loopAt(t * 0.42 + i / all.length, 1);
      const up = isLow ? 1 - life : life;
      one.position.set(
        1.8 + Math.sin(life * 7) * 0.14 + life * 0.75,
        2.1 + up * 1.35,
        0.6
      );
      one.scale.setScalar(grown(life) * 1.25);
      one.rotation.z = Math.sin(life * 9) * 0.25;
    }
  };
};

/** All that is a mood's own, round Tokkae */
export const buildProp = (mood: MoodId): Prop => {
  const made = new Group();

  const moves = [
    notes(made, mood),
    ...BUILDS[mood].map((build) => build(made)),
  ];

  return {
    group: made,
    move: (t) => {
      for (const move of moves) {
        move(t);
      }
    },
  };
};

const MIC_AT: Vec = [1.32, 0, 0.6];

export const buildMic = (scene: Object3D) => {
  const mic = group(scene, ...MIC_AT);
  const dark = vinyl("#25312c", { roughness: 0.35 });
  add(mic, new CylinderGeometry(0.34, 0.37, 0.06, 40), dark, [0, 0.03, 0]);
  add(mic, new CylinderGeometry(0.03, 0.03, 1.62, 16), dark, [0, 0.83, 0]);
  const top = group(mic, 0, 1.64, 0);
  top.rotation.set(-0.35, 0, 0.75);
  add(top, new CylinderGeometry(0.06, 0.045, 0.28, 20), dark);
  add(
    top,
    BALL,
    vinyl("#8f9c95", { metalness: 0.6, roughness: 0.3 }),
    [0, 0.2, 0],
    [0.115, 0.125, 0.115]
  );

  return mic;
};
