const COLOURS = [
  "#d9f27e",
  "#ff9fbf",
  "#ffcb60",
  "#8fd8ff",
  "#c3a6ff",
  "#fffdf2",
];

/** From each bottom corner */
const PIECES = 90;

/** How long the burst lasts, in seconds, the last one spent fading */
const LASTS = 4.5;

/** Pixels a second, gained each second */
const GRAVITY = 900;

interface Piece {
  colour: string;
  size: number;
  spin: number;
  turn: number;
  /** How fast it slows: paper, not stones */
  drag: number;
  vx: number;
  vy: number;
  x: number;
  y: number;
}

const between = (low: number, high: number) =>
  low + Math.random() * (high - low);

/** One side's pieces, thrown up and across from its corner */
const throwFrom = (side: -1 | 1, width: number, height: number): Piece[] =>
  Array.from({ length: PIECES }, (_, i) => {
    // From nearly straight up to half way over
    const angle = between(0.05, 0.75);
    // High enough for the top of any screen
    const speed = Math.sqrt(height) * between(38, 72);

    return {
      colour: COLOURS[i % COLOURS.length] ?? "#fff",
      drag: between(0.9, 1.7),
      size: between(6, 11),
      spin: between(-9, 9),
      turn: between(0, Math.PI * 2),
      vx: -side * Math.sin(angle) * speed,
      vy: -Math.cos(angle) * speed,
      x: side === -1 ? 0 : width,
      y: height,
    };
  });

/**
 * One burst of confetti over the whole canvas, from its two bottom corners.
 * Calls `onDone` when the last piece is gone; the function returned stops it.
 */
export const burst = (canvas: HTMLCanvasElement, onDone: () => void) => {
  const context = canvas.getContext("2d");

  if (!context) {
    onDone();

    return () => {
      // Nothing was started
    };
  }

  const { clientHeight: height, clientWidth: width } = canvas;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * scale;
  canvas.height = height * scale;

  const pieces = [
    ...throwFrom(-1, width, height),
    ...throwFrom(1, width, height),
  ];

  let started: number | null = null;
  let last = 0;
  let frame = 0;

  const draw = (time: number) => {
    started ??= time;
    const age = (time - started) / 1000;
    // A tab left and come back to doesn't jump
    const step = Math.min(0.05, (time - (last || time)) / 1000);
    last = time;

    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);

    if (age >= LASTS) {
      onDone();

      return;
    }

    context.globalAlpha = Math.min(1, LASTS - age);

    for (const piece of pieces) {
      const slowed = Math.exp(-piece.drag * step);
      piece.vx *= slowed;
      piece.vy = (piece.vy + GRAVITY * step) * slowed;
      piece.x += piece.vx * step;
      piece.y += piece.vy * step;
      piece.turn += piece.spin * step;

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.turn);
      // Turning over as it falls
      context.scale(1, Math.cos(piece.turn * 1.7));
      context.fillStyle = piece.colour;
      context.fillRect(
        -piece.size / 2,
        -piece.size / 3,
        piece.size,
        piece.size / 1.5
      );
      context.restore();
    }

    frame = requestAnimationFrame(draw);
  };

  frame = requestAnimationFrame(draw);

  return () => cancelAnimationFrame(frame);
};
