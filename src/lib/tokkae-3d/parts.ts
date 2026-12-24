import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  // oxlint-disable-next-line anti-slop/no-shape-in-symbol-names -- three.js's own name for it
  Shape as Outline,
  SphereGeometry,
} from "three";
import type {
  BufferGeometry,
  Material,
  MeshPhysicalMaterialParameters,
  Object3D,
} from "three";

export type Vec = readonly [number, number, number];

/** Soft vinyl in a colour */
export const vinyl = (hex: string, more?: MeshPhysicalMaterialParameters) =>
  new MeshPhysicalMaterial({
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    color: new Color(hex),
    envMapIntensity: 0.55,
    roughness: 0.5,
    ...more,
  });

/** One ball, stretched into most of what is round */
export const BALL = new SphereGeometry(1, 40, 28);

export const add = (
  parent: Object3D,
  geometry: BufferGeometry,
  material: Material,
  at: Vec = [0, 0, 0],
  scale: Vec = [1, 1, 1]
) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
};

export const group = (parent: Object3D, ...at: Vec) => {
  const made = new Group();
  made.position.set(...at);
  parent.add(made);

  return made;
};

const extruded = (outline: Outline, depth: number, bevel: number) => {
  const geometry = new ExtrudeGeometry(outline, {
    bevelSegments: 4,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 20,
    depth,
  });

  geometry.translate(0, 0, -depth / 2);

  return geometry;
};

/** A heart about two across, its point down */
export const heart = () => {
  const outline = new Outline();
  outline.moveTo(0, -0.95);
  outline.bezierCurveTo(-0.5, -0.5, -1, -0.1, -1, 0.35);
  outline.bezierCurveTo(-1, 0.95, -0.2, 1, 0, 0.45);
  outline.bezierCurveTo(0.2, 1, 1, 0.95, 1, 0.35);
  outline.bezierCurveTo(1, -0.1, 0.5, -0.5, 0, -0.95);

  return extruded(outline, 0.3, 0.08);
};

/** A flat outline from its corners, given a depth */
export const cutOut = (
  corners: readonly (readonly [number, number])[],
  depth: number,
  bevel: number
) => {
  const outline = new Outline();

  for (const [i, [x, y]] of corners.entries()) {
    if (i === 0) {
      outline.moveTo(x, y);
    } else {
      outline.lineTo(x, y);
    }
  }

  outline.closePath();

  return extruded(outline, depth, bevel);
};
