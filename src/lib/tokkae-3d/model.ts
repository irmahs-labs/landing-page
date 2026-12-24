import {
  Color,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  SplineCurve,
  TorusGeometry,
  Vector2,
  Vector3,
  Euler,
} from "three";
import type { Group, Object3D } from "three";

import { PALETTE } from "@/lib/tokkae";

import type { Pose } from "./motions";
import { add, BALL, group, vinyl } from "./parts";
import type { Vec } from "./parts";

/**
 * Tokkae in the round, after its pixel sprite: a head wider than its body, a
 * romduol on it, eyes wide apart, blush cheeks, a collar with a gold bell, a
 * pale belly and a tail that curls. It has no mouth.
 */

const HEAD = { round: 2.45, x: 1.1, y: 0.86, z: 0.92 };
const FRONT = new Vector3(0, 0, 1);

/**
 * The point of the head's surface in a direction, and which way the surface
 * faces there: rounder than a box, squarer than a ball, fuller at the cheeks
 */
const onHead = ([x, y, z]: Vec) => {
  const p = HEAD.round;

  const size =
    (Math.abs(x) ** p + Math.abs(y) ** p + Math.abs(z) ** p) ** (1 / p);

  const [u, v, w] = [x / size, y / size, z / size];
  const full = 1 - 0.1 * v;
  const slope = (n: number) => Math.sign(n) * Math.abs(n) ** (p - 1);

  return {
    at: new Vector3(u * HEAD.x * full, v * HEAD.y, w * HEAD.z * full),
    out: new Vector3(
      slope(u) / HEAD.x,
      slope(v) / HEAD.y,
      slope(w) / HEAD.z
    ).normalize(),
  };
};

const skullOf = () => {
  const geometry = new SphereGeometry(1, 72, 48);
  const { normal, position } = geometry.attributes;

  if (position && normal) {
    for (let i = 0; i < position.count; i += 1) {
      const { at, out } = onHead([
        position.getX(i),
        position.getY(i),
        position.getZ(i),
      ]);

      position.setXYZ(i, at.x, at.y, at.z);
      normal.setXYZ(i, out.x, out.y, out.z);
    }
  }

  return geometry;
};

/** A place on the head, facing out of it, to put something on */
const placeOn = (head: Object3D, towards: Vec, sunk = 0) => {
  const { at, out } = onHead(towards);
  const place = group(head, 0, 0, 0);
  place.position.copy(at).addScaledVector(out, -sunk);
  place.quaternion.setFromUnitVectors(FRONT, out);

  return place;
};

/** A limb hanging from its top, with round ends */
const limb = (length: number, thick: number, thin: number) => {
  const points: Vector2[] = [];

  for (let i = 0; i <= 10; i += 1) {
    const a = ((i / 10) * Math.PI) / 2;
    points.push(new Vector2(Math.sin(a) * thin, -length - Math.cos(a) * thin));
  }

  for (let i = 0; i <= 10; i += 1) {
    const a = ((i / 10) * Math.PI) / 2;
    points.push(new Vector2(Math.cos(a) * thick, Math.sin(a) * thick));
  }

  return new LatheGeometry(points, 28);
};

/** The body's outline, from its axis: across, then up */
const OUTLINE = [
  [0, 0.1],
  [0.3, 0.11],
  [0.5, 0.19],
  [0.61, 0.36],
  [0.635, 0.55],
  [0.6, 0.8],
  [0.51, 1.05],
  [0.42, 1.25],
  [0.36, 1.42],
  [0, 1.5],
] as const;

const bodyOf = () =>
  new LatheGeometry(
    new SplineCurve(OUTLINE.map(([x, y]) => new Vector2(x, y)))
      .getPoints(48)
      .map(({ x, y }) => new Vector2(Math.max(0, x), y)),
    48
  );

/** Its spots: where on the head, and how big */
const SPOTS: readonly (readonly [Vec, number])[] = [
  [[-0.32, 0.74, 0.55], 0.125],
  [[-0.72, 0.36, 0.52], 0.1],
  [[-0.62, 0.7, -0.1], 0.13],
  [[0.1, 0.8, -0.5], 0.15],
  [[0.62, 0.3, -0.7], 0.13],
  [[-0.35, 0.15, -0.95], 0.16],
  [[0.2, -0.2, -0.95], 0.1],
];

/** The tail, bead by bead */
const BEADS = 64;

const beadSize = (i: number) => 0.235 * (1 - i / BEADS) ** 0.72 + 0.035;

const isBand = (i: number) => (i / BEADS) % 0.24 > 0.16 && i > 8 && i < 55;

/** Tokkae's tail, whose beads follow one another round the curl */
const growTail = (parent: Object3D, bead: InstancedMesh) => {
  parent.add(bead);
  bead.castShadow = true;
  bead.receiveShadow = true;
  // It moves about, further than where it was first drawn
  bead.frustumCulled = false;

  for (let i = 0; i < BEADS; i += 1) {
    bead.setColorAt(i, new Color(isBand(i) ? PALETTE.d : PALETTE.g));
  }

  const root = new Matrix4().compose(
    new Vector3(0.08, 0.34, -0.42),
    new Quaternion().setFromEuler(new Euler(-1.6, 0, -1.2)),
    new Vector3(1, 1, 1)
  );

  const at = new Matrix4();
  const step = new Matrix4();
  const sized = new Matrix4();
  const euler = new Euler();
  const up = new Matrix4().makeTranslation(0, 0.04, 0);

  /** Its curl at a time: the sway runs down it to the tip */
  return (t: number) => {
    at.copy(root);

    for (let i = 0; i < BEADS; i += 1) {
      if (i > 0) {
        euler.set(
          i < 12 ? 0.012 : 0.041 + i * 0.0014,
          0,
          Math.sin(t * Math.PI - i * 0.07) * 0.014
        );
        at.multiply(up).multiply(step.makeRotationFromEuler(euler));
      }

      const size = beadSize(i);
      bead.setMatrixAt(i, sized.makeScale(size, size, size).premultiply(at));
    }

    bead.instanceMatrix.needsUpdate = true;
  };
};

const buildHead = (body: Group, skin: ReturnType<typeof skins>) => {
  const head = group(body, 0, 1.44, 0);
  const skull = group(head, 0, 0.74, 0);
  add(skull, skullOf(), skin.body);

  const sides = ([-1, 1] as const).map((side) => {
    const eye = placeOn(skull, [side * 0.5, -0.02, 0.86], 0.03);

    // Open, with a light in it
    const open = group(eye, 0, 0, 0);
    add(open, BALL, skin.eyes, [0, 0, 0], [0.135, 0.18, 0.075]);
    add(open, BALL, skin.shine, [-0.045, 0.075, 0.062], [0.042, 0.05, 0.02]);
    add(open, BALL, skin.shine, [0.045, -0.065, 0.06], [0.02, 0.024, 0.012]);

    // Smiling, a little arch; and shut, the same one upside down
    const arch = new TorusGeometry(0.13, 0.036, 12, 28, Math.PI);
    const smile = add(eye, arch, skin.eyes, [0, -0.04, 0.035]);
    const shut = add(eye, arch, skin.eyes, [0, 0.05, 0.035]);
    shut.rotation.z = Math.PI;

    const brow = placeOn(skull, [side * 0.47, 0.32, 0.86], 0.01);
    add(brow, BALL, skin.eyes, [0, 0, 0.01], [0.15, 0.03, 0.03]);

    const cheek = placeOn(skull, [side * 0.8, -0.42, 0.62], 0.02);
    add(cheek, BALL, skin.blush, [0, 0, 0], [0.2, 0.135, 0.045]);

    const nostril = placeOn(skull, [side * 0.075, -0.2, 0.97], 0.004);
    add(nostril, BALL, skin.spots, [0, 0, 0], [0.02, 0.015, 0.012]);

    return { brow, browAt: brow.rotation.z, open, shut, side, smile };
  });

  for (const [towards, size] of SPOTS) {
    add(
      placeOn(skull, towards, 0.012),
      BALL,
      skin.spots,
      [0, 0, 0],
      [size, size * 0.9, 0.035]
    );
  }

  // The romduol
  const flower = placeOn(skull, [0.52, 0.66, 0.6], -0.03);
  flower.scale.setScalar(1.3);

  for (let i = 0; i < 5; i += 1) {
    const turn = group(flower, 0, 0, 0);
    turn.rotation.z = (i / 5) * Math.PI * 2 + 0.3;

    const petal = add(
      turn,
      BALL,
      skin.petals,
      [0, 0.18, 0.045],
      [0.125, 0.165, 0.04]
    );

    petal.rotation.x = 0.3;
  }

  add(flower, BALL, skin.gold, [0, 0, 0.07], [0.095, 0.095, 0.07]);

  return { head, sides };
};

const skins = () => ({
  belly: vinyl(PALETTE.b),
  blush: vinyl(PALETTE.p),
  body: vinyl(PALETTE.g),
  eyes: vinyl("#1d2822", {
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    roughness: 0.12,
  }),
  gold: vinyl(PALETTE.O, { roughness: 0.3 }),
  petals: vinyl("#fffaf0"),
  shine: new MeshBasicMaterial({ color: "#ffffff" }),
  spots: vinyl(PALETTE.d),
});

export interface Gecko {
  /** Puts every part where the pose says, at a time (for the tail and blinks) */
  act: (pose: Pose, t: number) => void;
  root: Group;
}

export const buildGecko = (scene: Object3D): Gecko => {
  const skin = skins();
  const root = group(scene, 0, 0, 0);
  const body = group(root, 0, 0, 0);

  add(body, bodyOf(), skin.body, [0, 0, 0], [1, 1, 0.92]);
  add(body, BALL, skin.belly, [0, 0.67, 0.2], [0.43, 0.5, 0.425]);

  for (const [x, y, z, size] of [
    [-0.3, 1.02, -0.36, 0.1],
    [0.12, 0.85, -0.55, 0.12],
    [-0.22, 0.56, -0.53, 0.09],
  ] as const) {
    add(body, BALL, skin.spots, [x, y, z], [size, size, 0.06]);
  }

  // The collar and its bell
  const collar = new TorusGeometry(0.42, 0.1, 18, 48);
  add(body, collar, skin.spots, [0, 1.34, 0.01], [1, 0.96, 1]).rotation.x =
    Math.PI / 2;
  add(body, BALL, skin.gold, [0, 1.25, 0.5], [0.125, 0.125, 0.115]);

  const rim = new TorusGeometry(0.112, 0.016, 10, 32);
  add(body, rim, skin.gold, [0, 1.25, 0.5]).rotation.x = Math.PI / 2;
  add(body, BALL, skin.eyes, [0, 1.185, 0.59], [0.026, 0.034, 0.02]);

  const { head, sides } = buildHead(body, skin);

  const arm = (side: -1 | 1) => {
    const made = group(body, side * 0.43, 1.14, 0.08);
    add(made, limb(0.5, 0.15, 0.125), skin.body);
    const hand = group(made, 0, -0.58, 0);
    add(hand, BALL, skin.spots, [0, 0, 0], [0.135, 0.125, 0.115]);

    for (const x of [-1, 0, 1]) {
      add(
        hand,
        BALL,
        skin.spots,
        [x * 0.092, x ? -0.09 : -0.115, 0],
        [0.056, 0.062, 0.056]
      );
    }

    return made;
  };

  const left = arm(-1);
  const right = arm(1);

  for (const side of [-1, 1]) {
    const foot = group(body, side * 0.32, 0.1, 0.16);
    foot.rotation.y = side * 0.3;
    add(foot, BALL, skin.spots, [0, 0, 0.08], [0.2, 0.11, 0.27]);

    for (const x of [-1, 0, 1]) {
      add(
        foot,
        BALL,
        skin.spots,
        [x * 0.12, -0.02, 0.3 - Math.abs(x) * 0.05],
        [0.075, 0.075, 0.085]
      );
    }
  }

  const curl = growTail(
    body,
    new InstancedMesh(new SphereGeometry(1, 18, 14), vinyl("#ffffff"), BEADS)
  );

  return {
    act: (pose, t) => {
      root.position.y = pose.hop;
      body.rotation.z = -pose.lean;
      body.scale.set(
        1 - pose.breath * 0.6,
        1 + pose.breath,
        1 - pose.breath * 0.6
      );
      head.rotation.set(pose.nod, pose.turn, -pose.tilt);
      left.rotation.set(-pose.leftForward, 0, -pose.left);
      right.rotation.set(-pose.rightForward, 0, pose.right);

      const isBlinking = t % 3.7 < 0.13;

      for (const { brow, browAt, open, shut, side, smile } of sides) {
        open.visible = pose.eyes === "open";
        open.scale.y = isBlinking ? 0.12 : 1;
        smile.visible = pose.eyes === "smile";
        shut.visible = pose.eyes === "shut";
        brow.visible = Math.abs(pose.brow) > 0.15;
        brow.rotation.z = browAt + side * pose.brow * 0.42;
      }

      curl(t);
    },
    root,
  };
};

/** Frees what a scene keeps on the graphics card */
export const discard = (scene: Object3D) => {
  scene.traverse((it) => {
    if (it instanceof Mesh) {
      // SAFETY: every mesh here is made with one material, never a list
      const { geometry, material } = it as Mesh<
        SphereGeometry,
        MeshBasicMaterial
      >;

      // The ball is every scene's
      if (geometry !== BALL) {
        geometry.dispose();
      }

      material.dispose();
    }
  });
};
