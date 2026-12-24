import {
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  DoubleSide,
} from "three";
import type { Object3D } from "three";

import { chance } from "./props";

/** So a second and a third click have paper of their own */
const PIECES = 330;
const PER_THROW = 110;
const SECONDS = 2.8;
const FALL = 4.4;

const COLOURS = [
  "#f0675c",
  "#f2b23a",
  "#4a7fc0",
  "#8cc56a",
  "#f59aa0",
  "#fffaf0",
  "#9b7fd1",
];

/** Where a piece is so long after it was thrown: it slows, then flutters down */
const pieceAt = (i: number, age: number): readonly [number, number, number] => {
  const round = chance(i) * Math.PI * 2;
  const out = 0.8 + chance(i + 300) * 3.4;
  const up = 1.2 + chance(i + 600) * 3;
  const slowed = (1 - Math.exp(-2.6 * age)) / 2.6;

  return [
    Math.cos(round) * out * slowed * 1.7 + Math.sin(age * 5 + i) * 0.09 * age,
    up * slowed - (FALL / 2.6) * (age - slowed),
    Math.sin(round) * out * slowed * 0.8,
  ];
};

export const buildConfetti = (scene: Object3D) => {
  const paper = new InstancedMesh(
    new PlaneGeometry(0.17, 0.11),
    new MeshBasicMaterial({ side: DoubleSide }),
    PIECES
  );

  paper.frustumCulled = false;
  scene.add(paper);

  const thrown = Array.from({ length: PIECES }, () => ({ at: -99, from: 0 }));
  let next = 0;

  for (let i = 0; i < PIECES; i += 1) {
    paper.setColorAt(i, new Color(COLOURS[i % COLOURS.length]));
  }

  const matrix = new Matrix4();
  const place = new Vector3();
  const turn = new Quaternion();
  const euler = new Euler();
  const size = new Vector3();

  return {
    /** Moves every piece on; false once there is none left in the air */
    move: (now: number) => {
      let isFlying = false;

      for (const [i, { at, from }] of thrown.entries()) {
        const age = now - at;
        const isUp = age >= 0 && age < SECONDS;
        const [x, y, z] = isUp ? pieceAt(i, age) : [0, 0, 0];
        isFlying ||= isUp;
        place.set(x, from + y, z);
        euler.set(age * (4 + chance(i) * 6), i, age * (3 + chance(i + 9) * 5));
        turn.setFromEuler(euler);
        size.setScalar(isUp ? Math.min(1, (SECONDS - age) * 3) : 0);
        paper.setMatrixAt(i, matrix.compose(place, turn, size));
      }

      paper.instanceMatrix.needsUpdate = true;
      paper.visible = isFlying;

      return isFlying;
    },
    throwFrom: (height: number, now: number) => {
      for (let i = 0; i < PER_THROW; i += 1) {
        const piece = thrown[(next + i) % PIECES];

        if (piece) {
          piece.at = now;
          piece.from = height;
        }
      }

      next = (next + PER_THROW) % PIECES;
    },
  };
};
