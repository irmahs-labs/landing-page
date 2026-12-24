import { InstancedMesh, Matrix4, Scene, Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { MOODS } from "@/lib/moods";

import { buildConfetti } from "./confetti";
import { buildGecko } from "./model";
import { blend, jumpAt, poseAt, REST } from "./motions";
import { buildProp } from "./props";

/** Moments all through a mood, ten a second */
const TIMES = Array.from({ length: 160 }, (_, i) => i / 10);

/** Every place in a scene, as one list of numbers */
const places = (scene: Scene) => {
  const all: number[] = [];
  scene.updateMatrixWorld(true);
  scene.traverse((part) => all.push(...part.matrixWorld.elements));

  return all;
};

describe("Tokkae's poses", () => {
  it("never put her under the floor, nor out of the picture", () => {
    for (const { id } of MOODS) {
      for (const t of TIMES) {
        const { hop } = poseAt(id, t);
        expect(hop).toBeGreaterThanOrEqual(0);
        expect(hop).toBeLessThan(0.75);
      }
    }
  });

  it("give each mood a face of its own", () => {
    expect(poseAt("angry", 0.85).brow).toBeGreaterThan(0);
    expect(poseAt("sad", 0.85).brow).toBeLessThan(0);
    expect(poseAt("happy", 0.85).eyes).toBe("smile");
    expect(poseAt("love", 0.85).leftForward).toBeGreaterThan(0.5);
  });

  it("leave the floor in the middle of a jump and are back at its end", () => {
    expect(jumpAt(0).hop).toBe(0);
    expect(jumpAt(0.46).hop).toBeGreaterThan(0.7);
    expect(jumpAt(1).hop).toBe(0);
    expect(jumpAt(1).left).toBeCloseTo(REST.left);
  });

  it("blend from one to the other", () => {
    const up = { ...REST, hop: 1, eyes: "smile" as const };
    expect(blend(REST, up, 0)).toEqual(REST);
    expect(blend(REST, up, 1)).toEqual(up);
    expect(blend(REST, up, 0.5).hop).toBe(0.5);
  });
});

describe("Tokkae's scenes", () => {
  it("move in every mood, and always to a real place", () => {
    for (const { id } of MOODS) {
      const scene = new Scene();
      const gecko = buildGecko(scene);
      const prop = buildProp(id);
      scene.add(prop.group);

      const seen = TIMES.map((t) => {
        gecko.act(poseAt(id, t), t);
        prop.move(t);
        const all = places(scene);
        expect(all.every(Number.isFinite)).toBe(true);

        return all.join(",");
      });

      expect(new Set(seen).size).toBe(TIMES.length);
    }
  });

  it("stand still while time does", () => {
    for (const { id } of MOODS) {
      const scene = new Scene();
      const prop = buildProp(id);
      scene.add(prop.group);
      prop.move(3.3);
      const before = places(scene);
      prop.move(9.1);
      prop.move(3.3);
      expect(places(scene)).toEqual(before);
    }
  });
});

describe("Tokkae's confetti", () => {
  it("goes up, comes down, and is gone", () => {
    const scene = new Scene();
    const confetti = buildConfetti(scene);
    const [paper] = scene.children;
    expect(confetti.move(1)).toBe(false);

    const highest = (now: number) => {
      const matrix = new Matrix4();
      const heights: number[] = [];

      if (paper instanceof InstancedMesh) {
        for (let i = 0; i < 70; i += 1) {
          paper.getMatrixAt(i, matrix);
          heights.push(new Vector3().setFromMatrixPosition(matrix).y);
        }
      }

      return { now, y: Math.max(...heights) };
    };

    confetti.throwFrom(3, 1);
    expect(confetti.move(1.5)).toBe(true);
    const early = highest(1.5);
    expect(early.y).toBeGreaterThan(3.3);
    expect(confetti.move(3.4)).toBe(true);
    expect(highest(3.4).y).toBeLessThan(early.y);
    expect(confetti.move(3.9)).toBe(false);
  });
});
