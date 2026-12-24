import {
  BackSide,
  Color,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  WebGLRenderer,
  BoxGeometry,
} from "three";

import type { MoodId } from "@/lib/moods";

import { buildConfetti } from "./confetti";
import { buildGecko, discard } from "./model";
import {
  blend,
  JUMP_SECONDS,
  jumpAt,
  poseAt,
  smooth,
  THROWS_AT,
} from "./motions";
import { add, cutOut, group, vinyl } from "./parts";
import { buildMic, buildProp } from "./props";
import type { Prop } from "./props";

/** Where a mood starts, so a held one already looks like itself */
const OPENS_AT = 0.85;

/** How long one mood's things take to go, and the next one's to come */
const CHANGE_SECONDS = 0.45;

export interface Stage {
  dispose: () => void;
  /** Up she goes, with confetti, and back to her song */
  jump: () => void;
  resize: (width: number, height: number) => void;
  /** Nothing is drawn while nobody can see it */
  setSeen: (isSeen: boolean) => void;
  setPlaying: (isPlaying: boolean) => void;
  /** Sings in another mood, whose weather comes as the last one's goes */
  sing: (mood: MoodId) => void;
}

/** A soft room round the stage, seen only in Tokkae's shine */
const light = (scene: Scene, renderer: WebGLRenderer) => {
  const room = new Scene();
  const dome = new SphereGeometry(20, 24, 16);
  const { position } = dome.attributes;
  const low = [0.2, 0.26, 0.24] as const;
  const high = [0.8, 0.86, 0.82] as const;
  const tints: number[] = [];

  for (let i = 0; i < (position?.count ?? 0); i += 1) {
    const up = smooth(-0.6, 1, (position?.getY(i) ?? 0) / 20);
    tints.push(...low.map((n, c) => n + ((high[c] ?? n) - n) * up));
  }

  dome.setAttribute("color", new Float32BufferAttribute(tints, 3));
  room.add(
    new Mesh(
      dome,
      new MeshBasicMaterial({ side: BackSide, vertexColors: true })
    )
  );

  for (const [x, y, z, w, h, power] of [
    [-7, 8, 7, 5, 5, 9],
    [9, 4, 2, 2, 7, 4],
  ] as const) {
    const lamp = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({
        color: new Color(power, power, power * 0.92),
        side: DoubleSide,
      })
    );

    lamp.position.set(x, y, z);
    lamp.lookAt(0, 0, 0);
    room.add(lamp);
  }

  const maker = new PMREMGenerator(renderer);
  scene.environment = maker.fromScene(room, 0.03).texture;
  maker.dispose();
  discard(room);

  const sun = new DirectionalLight("#fff1d6", 2.3);
  sun.position.set(-3.5, 7, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    bottom: -2.5,
    far: 18,
    left: -3.5,
    near: 1,
    right: 3.5,
    top: 4.5,
  });

  const edge = new DirectionalLight("#e9f7c0", 1.2);
  edge.position.set(5, 3.5, -6);
  scene.add(sun, edge, new HemisphereLight("#eef6ea", "#7f9e78", 0.75));
};

/** The lily pad Tokkae stands on */
const buildPad = (scene: Scene) => {
  const size = 1.95;

  const corners = Array.from({ length: 65 }, (_, i) => {
    const a = 0.16 + (i / 64) * (Math.PI * 2 - 0.32);

    return [Math.cos(a) * size, Math.sin(a) * size] as const;
  });

  const pad = group(scene, 0, -0.07, 0);
  pad.rotation.y = 0.6;

  const leaf = add(
    pad,
    cutOut([[0, 0], ...corners], 0.04, 0.04),
    vinyl("#5c9f62", { clearcoat: 0.2, roughness: 0.62 })
  );

  leaf.rotation.x = -Math.PI / 2;

  const vein = vinyl("#79b574", { clearcoat: 0, roughness: 0.7 });

  for (let i = 1; i < 11; i += 1) {
    const a = 0.16 + (i * (Math.PI * 2 - 0.32)) / 11;

    const line = add(pad, new BoxGeometry(size * 0.82, 0.012, 0.022), vein, [
      Math.cos(a) * size * 0.5,
      0.062,
      -Math.sin(a) * size * 0.5,
    ]);

    line.rotation.y = a;
    line.castShadow = false;
  }
};

/**
 * Draws Tokkae at her mic in 3D on a canvas. Throws where the browser can't
 * draw in 3D. With `isCalm`, for visitors who ask for less motion, she changes
 * moods at once, and waves at a click in place of the jump.
 */
export const createStage = (
  canvas: HTMLCanvasElement,
  { isCalm, mood: first }: { isCalm: boolean; mood: MoodId }
): Stage => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas });
  renderer.shadowMap.enabled = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 60);
  light(scene, renderer);
  buildPad(scene);
  const gecko = buildGecko(scene);
  buildMic(scene);
  const confetti = buildConfetti(scene);

  // The moods seen so far keep their things, for the next time round
  const props = new Map<MoodId, Prop>();

  const propOf = (id: MoodId) => {
    const known = props.get(id);

    if (known) {
      return known;
    }

    const made = buildProp(id);
    props.set(id, made);
    scene.add(made.group);

    return made;
  };

  let mood = first;
  let last: { mood: MoodId; time: number } | null = null;
  /** The song's own clock, which stands still while it's paused */
  let time = OPENS_AT;
  /** The stage's clock, which doesn't */
  let now = 0;
  let changedAt = -99;
  let jumpedAt = -99;
  let hasThrown = true;
  let isPlaying = false;
  let isSeen = true;
  let frame = 0;
  let before = 0;

  const draw = () => {
    const change = smooth(0, CHANGE_SECONDS, now - changedAt);
    const jumping = (now - jumpedAt) / JUMP_SECONDS;
    const isJumping = jumping >= 0 && jumping < 1;
    let pose = poseAt(mood, time);

    if (last && change < 1) {
      pose = blend(poseAt(last.mood, last.time), pose, change);
    }

    if (isJumping) {
      const into = smooth(0, 0.1, jumping) - smooth(0.88, 1, jumping);
      const jump = jumpAt(jumping);
      pose = blend(
        pose,
        isCalm ? { ...pose, eyes: "smile", left: 2.2 } : jump,
        into
      );
    }

    gecko.act(pose, time);

    for (const [name, { group: made, move }] of props) {
      let size = 0;

      if (name === mood) {
        size = change;
      } else if (name === last?.mood) {
        size = 1 - smooth(0, 0.5, change);
      }

      made.visible = size > 0.01;

      if (made.visible) {
        made.scale.setScalar(size);
        made.position.y = (1 - size) * 1.4;
        move(name === mood ? time : (last?.time ?? 0));
      }
    }

    const isFlying = confetti.move(now);
    renderer.render(scene, camera);

    return isPlaying || isJumping || isFlying || change < 1;
  };

  const tick = (ms: number) => {
    // A tab left and come back to doesn't leap ahead
    const dt = Math.min(0.05, before ? (ms - before) / 1000 : 0);
    before = ms;
    now += dt;

    // She stops singing to jump, and goes on where she was
    if (isPlaying && now - jumpedAt >= JUMP_SECONDS) {
      time += dt;
    }

    if (!hasThrown && now - jumpedAt >= JUMP_SECONDS * THROWS_AT) {
      hasThrown = true;
      confetti.throwFrom(2.9, now);
    }

    frame = draw() && isSeen ? requestAnimationFrame(tick) : 0;
  };

  /** Draws on, from standing still */
  const wake = () => {
    if (!frame && isSeen) {
      before = 0;
      frame = requestAnimationFrame(tick);
    }
  };

  propOf(first);

  return {
    dispose: () => {
      cancelAnimationFrame(frame);
      isSeen = false;
      discard(scene);
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    jump: () => {
      // One jump at a time
      if (now - jumpedAt >= JUMP_SECONDS) {
        jumpedAt = now;
        hasThrown = isCalm;
        wake();
      }
    },
    resize: (width, height) => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;

      // All of Tokkae with room to jump, and her things to either side
      const tall = 2 * Math.tan((camera.fov * Math.PI) / 360);
      const far = Math.max(4.5 / tall, 5 / (tall * camera.aspect));
      camera.position.set(0, 1.7 + far * 0.13, far);
      camera.lookAt(0, 1.74, 0);
      camera.updateProjectionMatrix();
      draw();
      wake();
    },
    setPlaying: (next) => {
      isPlaying = next;
      wake();
    },
    setSeen: (next) => {
      isSeen = next;

      if (next) {
        wake();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    sing: (next) => {
      if (next !== mood) {
        last = { mood, time };
        mood = next;
        time = OPENS_AT;
        changedAt = isCalm ? -99 : now;
        propOf(next);
        wake();
      }
    },
  };
};
