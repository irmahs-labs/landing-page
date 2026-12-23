/**
 * Makes IrmaOS's web icons in public/icons from Irma's artwork.
 *
 *   node scripts/irmaos-icons.mjs "<folder with Interface and Scenes>"
 */
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const [source] = process.argv.slice(2);

if (!source) {
  throw new Error("Say where the artwork is");
}

const OUT = "public/icons";

/** The dock's icons at their largest, on a sharp screen */
const TILE = 208;
const BRAND = 104;
const CLEAR = "#0000";

const slug = (name) => name.toLowerCase().replaceAll(" ", "-");

const pictures = async (folder) => {
  const names = await readdir(folder);

  return names.filter((name) => name.endsWith(".png"));
};

const save = (image, name) =>
  image.webp({ alphaQuality: 95, quality: 88 }).toFile(`${OUT}/${name}.webp`);

/**
 * The calendar's page without its painted day: the page writes the real one
 * there. Each row is filled in from the paper on either side.
 */
const blankPage = async (file) => {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const [left, right, top, bottom] = [56, 196, 120, 206];
  const at = (x, y) => (y * info.width + x) * 4;

  for (let y = top; y < bottom; y += 1) {
    for (let x = left + 1; x < right; x += 1) {
      const u = (x - left) / (right - left);

      for (let i = 0; i < 4; i += 1) {
        data[at(x, y) + i] =
          data[at(left, y) + i] * (1 - u) + data[at(right, y) + i] * u;
      }
    }
  }

  return sharp(data, {
    raw: { channels: 4, height: info.height, width: info.width },
  });
};

/** Where a picture's drawing is, leaving out its faint edges */
const drawnBox = async (file) => {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let [x0, y0, x1, y1] = [info.width, info.height, 0, 0];

  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 40) {
      const x = ((i - 3) / 4) % info.width;
      const y = Math.floor((i - 3) / 4 / info.width);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }

  return { height: y1 - y0 + 1, left: x0, top: y0, width: x1 - x0 + 1 };
};

/** The skies, all to one scale, each in the middle of its square */
const skies = async () => {
  const folder = path.join(source, "Scenes/Weather");
  const names = await pictures(folder);
  const boxes = await Promise.all(names.map((n) => drawnBox(`${folder}/${n}`)));
  const side = Math.max(...boxes.flatMap((b) => [b.width, b.height]));

  await Promise.all(
    names.map(async (name, i) => {
      const box = boxes[i];
      const x = Math.floor((side - box.width) / 2);
      const y = Math.floor((side - box.height) / 2);

      const square = await sharp(`${folder}/${name}`)
        .extract(box)
        .extend({
          background: CLEAR,
          bottom: side - box.height - y,
          left: x,
          right: side - box.width - x,
          top: y,
        })
        .png()
        .toBuffer();

      await save(
        sharp(square).resize(TILE),
        `weather/${slug(path.basename(name, ".png"))}`
      );
    })
  );
};

const icons = async () => {
  const folder = path.join(source, "Interface/Icons");
  const names = await pictures(folder);

  await Promise.all(
    names.map(async (name) => {
      const file = `${folder}/${name}`;

      const image =
        name === "Calendar.png" ? await blankPage(file) : sharp(file);

      await save(image.resize(TILE), slug(path.basename(name, ".png")));
    })
  );
};

/** The gecko, and each city's flower from the 3D set, like the dock's icons */
const BRANDS = [
  ["gecko", "Interface/Brand/Gecko.png"],
  ["lys", "../icons/3d-lys.png"],
  ["rumdoul", "../icons/3d-rumdoul.png"],
];

const brand = async () => {
  await Promise.all(
    BRANDS.map(([name, file]) =>
      save(
        sharp(path.join(source, file))
          .trim()
          .resize(BRAND, BRAND, { background: CLEAR, fit: "contain" }),
        name
      )
    )
  );
};

await mkdir(`${OUT}/weather`, { recursive: true });

await Promise.all([icons(), brand(), skies()]);
