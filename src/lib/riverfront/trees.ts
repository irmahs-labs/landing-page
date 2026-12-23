import type { Tree } from "./art";
import type { Context, World } from "./world";

/** Cloth and leaves move with the gusts, up to a point */
export const breeze = (world: World) => Math.min(2, world.wind / 22);

/** Sprigs and the flag hang over the rest of their layer */
const onTop = ({ kind }: Tree) => kind === "sprig" || kind === "flag";

const drawFlag = (c: Context, { art, x, y }: Tree, world: World) => {
  const power = breeze(world);
  const time = world.windPhase;
  c.save();
  c.translate(x, 0);
  c.scale(world.air.side, 1);

  for (let i = 0; i < art.width; i += 1) {
    const u = i / art.width;

    const lift =
      3.3 * Math.sin(time * 3 - u * 5) + 1.2 * Math.sin(time * 4.6 - u * 3);

    c.drawImage(
      art,
      i,
      0,
      1,
      art.height,
      i,
      y + power * u * lift,
      1.15,
      art.height
    );
  }

  c.restore();
};

const REACH = { bush: 4.5, crown: 4.8, palm: 8 } as const;

const drawTree = (c: Context, tree: Tree, world: World) => {
  const { art, ax, ay, kind, x, y } = tree;
  const { side } = world.air;
  const time = world.windPhase;

  // The same gust crosses the bank from tree to tree
  const sway =
    -side *
    breeze(world) *
    (0.81 +
      0.66 * Math.sin(time * 1.42 - side * ax * 0.005) +
      0.14 * Math.sin(time * 2.84 + ax * 0.09));

  c.save();
  c.translate(ax, ay);

  if (kind === "sprig") {
    c.rotate(0.085 * sway);
  } else if (kind === "palm" || kind === "crown" || kind === "bush") {
    // The foot stays on the trunk
    c.transform(1, 0, (sway * REACH[kind]) / (ay - y), 1, 0, 0);
  }

  c.drawImage(art, x - ax, y - ay);
  c.restore();
};

/** The trees along the bank, or the branch hanging in front of everything. */
export const drawTrees = (
  c: Context,
  world: World,
  layer: "bank" | "front"
) => {
  const front = layer === "front";

  const trees = world.art.trees.filter(
    ({ kind }) => front === (kind === "branch" || kind === "sprig")
  );

  c.save();

  if (front) {
    const power = breeze(world);
    const bend = Math.sin(world.windPhase * 1.22);
    c.translate(0, 175);
    c.transform(
      1,
      power * 0.009 * bend,
      0,
      1,
      world.air.side * power * (3 + 2.8 * bend),
      0
    );
    c.translate(0, -175);
  }

  for (const tree of [
    ...trees.filter((one) => !onTop(one)),
    ...trees.filter(onTop),
  ]) {
    if (tree.kind === "flag") {
      drawFlag(c, tree, world);
    } else {
      drawTree(c, tree, world);
    }
  }

  c.restore();
};
