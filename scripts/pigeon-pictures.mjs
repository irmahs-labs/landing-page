/**
 * Makes the pictures of the pigeon collection from Irma's artwork: each pigeon
 * on its own, the shape of one not found yet, a postcard of each city's
 * flowers for them to stand on, and the folder's icon.
 *
 *   node scripts/pigeon-pictures.mjs "<folder with Interface and Scenes>"
 */
import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const [source] = process.argv.slice(2);

if (!source) {
  throw new Error("Say where the artwork is");
}

const OUT = "public/pigeons";
const FLOCK = path.join(source, "Scenes/Pigeons/Collection");

/** As large as the postcard shows them, on a sharp screen */
const SIDE = 240;

/** Like the dock's icons (irmaos-icons.mjs) */
const TILE = 208;

const slug = (name) => name.toLowerCase().replaceAll(/[^a-z]+/gu, "-");

const save = (image, file) =>
  image.webp({ alphaQuality: 95, effort: 6, quality: 80 }).toFile(file);

const pigeon = (name) =>
  sharp(path.join(FLOCK, `${name}.png`)).resize(SIDE, SIDE, {
    background: "#0000",
    fit: "contain",
    position: "bottom",
  });

/** Only the outline of a pigeon, all in one colour */
const outlineOf = async (image, color, side) => {
  const { data, info } = await image
    .ensureAlpha()
    .extractChannel("alpha")
    .blur(side / 70)
    .linear(4, -3 * 128)
    .raw()
    .toBuffer({ resolveWithObject: true });

  return sharp({
    create: {
      background: color,
      channels: 3,
      height: info.height,
      width: info.width,
    },
  })
    .joinChannel(data, {
      raw: { channels: 1, height: info.height, width: info.width },
    })
    .png()
    .toBuffer();
};

/** The flowers each city's left-hand pigeon stands on, seen from close by */
const POSTCARDS = {
  paris: { folder: "Scenes/Paris", left: 82, top: 806 },
  "phnom-penh": { folder: "Scenes/Phnom Penh", left: 14, top: 816 },
};

const VIEW = { height: 84, width: 252 };

const postcard = async ([id, { folder, left, top }]) => {
  const layer = (name) => path.join(source, folder, `Layers/${name}.png`);

  const scene = await sharp(layer("Background"))
    .composite([{ input: layer("Water") }, { input: layer("Foreground") }])
    .png()
    .toBuffer();

  await save(
    sharp(scene)
      .extract({ ...VIEW, left, top })
      .resize(VIEW.width * 4, VIEW.height * 4, { kernel: "lanczos3" }),
    `${OUT}/${id}.webp`
  );
};

/** A pigeon pressed into one of Irma's folders, as on her other two */
const folder = async () => {
  const side = 92;
  const [ink, paper] = ["#6d6597", "#b9b3d3"];

  const bird = await outlineOf(
    sharp(path.join(FLOCK, "Blue - Bar.png")).resize(side * 4, side * 4),
    ink,
    side * 4
  );

  const details = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 384" width="${side * 4}" height="${side * 4}">
    <circle cx="101" cy="62" r="13" fill="${paper}"/>
    <path d="M150 168 C 190 150 262 180 318 262 C 262 292 170 290 146 232 C 138 208 138 184 150 168 Z" fill="none" stroke="${paper}" stroke-width="13" stroke-linejoin="round"/>
  </svg>`;

  // Drawn large first: sharp makes a picture smaller before it lays others on it
  const large = await sharp(bird)
    .composite([{ input: Buffer.from(details) }])
    .toBuffer();

  const glyph = await sharp(large).resize(side, side).toBuffer();

  await save(
    sharp(
      await sharp(path.join(source, "Interface/Icons/Folders/Lavender.png"))
        .composite([{ input: glyph, left: 81, top: 104 }])
        .png()
        .toBuffer()
    ).resize(TILE),
    "public/icons/pigeons.webp"
  );
};

await rm(OUT, { force: true, recursive: true });

await mkdir(OUT, { recursive: true });

const names = JSON.parse(
  await readFile(path.join(FLOCK, "index.json"), "utf-8")
);

await Promise.all([
  ...names.map((name) => save(pigeon(name), `${OUT}/${slug(name)}.webp`)),
  outlineOf(pigeon("Blue - Bar"), "#0d241e", SIDE).then((outline) =>
    save(sharp(outline), `${OUT}/unknown.webp`)
  ),
  ...Object.entries(POSTCARDS).map(postcard),
  folder(),
]);
