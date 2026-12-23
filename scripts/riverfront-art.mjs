/**
 * Makes the riverfront's web images from Irma's artwork: WebP sheets in
 * public/riverfront, and where each picture sits on them in
 * src/lib/riverfront/sheets.json.
 *
 *   node scripts/riverfront-art.mjs "<folder with Paris, Phnom Penh, Walkers…>"
 */
import {
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const [source] = process.argv.slice(2);

if (!source) {
  throw new Error("Say where the Scenes folder is");
}

const OUT = "public/riverfront";
const GAP = 2;
const SHEET_WIDTH = 1600;

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const CITIES = { paris: "Paris", "phnom-penh": "Phnom Penh" };
const sheets = {};
const trees = {};

const art = (name) => path.join(source, `${name}.png`);

const twenty = (folder) =>
  Array.from({ length: 20 }, (_, i) => `${folder}/${i + 1}`);

/** Lays the pictures out in rows on one sheet, and notes each one's place. */
const sheet = async (name, pictures, size, quality = 84) => {
  const images = await Promise.all(
    pictures.map((picture) => {
      const image = sharp(art(picture));

      return (size ? image.resize(size) : image)
        .png()
        .toBuffer({ resolveWithObject: true });
    })
  );

  const places = [];
  let x = 0;
  let y = 0;
  let row = 0;
  let width = 0;

  for (const { info } of images) {
    if (x && x + info.width > SHEET_WIDTH) {
      x = 0;
      y += row + GAP;
      row = 0;
    }

    places.push([x, y, info.width, info.height]);
    x += info.width + GAP;
    row = Math.max(row, info.height);
    width = Math.max(width, x);
  }

  const file = path.join(OUT, `${name}.webp`);
  await mkdir(path.dirname(file), { recursive: true });
  await sharp({
    create: { background: "#0000", channels: 4, height: y + row, width },
  })
    .composite(
      images.map(({ data }, i) => ({
        input: data,
        left: places[i][0],
        top: places[i][1],
      }))
    )
    .webp({ alphaQuality: 90, effort: 6, quality })
    .toFile(file);
  sheets[name] = places;
};

const city = async ([id, folder]) => {
  const layers = ["Background", "Water", "Foreground"];
  await mkdir(path.join(OUT, id), { recursive: true });
  await Promise.all(
    layers.map((layer) =>
      sharp(art(`${folder}/Layers/${layer}`))
        .webp({ alphaQuality: 90, effort: 6, quality: 82 })
        .toFile(path.join(OUT, id, `${layer.toLowerCase()}.webp`))
    )
  );

  const anchors = JSON.parse(
    await readFile(path.join(source, folder, "Trees/anchors.json"), "utf-8")
  );

  trees[id] = anchors.map(({ ax, ay, kind, x, y }) => ({ ax, ay, kind, x, y }));
  await sheet(
    `${id}/trees`,
    anchors.map(({ name }) => `${folder}/Trees/${name}`)
  );

  const boats = await readdir(path.join(source, folder, "Boats"));
  await sheet(
    `${id}/boats`,
    boats
      .filter((name) => /^[1-5] .*\.png$/u.test(name))
      .toSorted()
      .map((name) => `${folder}/Boats/${name.slice(0, -4)}`)
  );

  await Promise.all(
    DAYS.map(async (day, i) => {
      const stand = `Vendors/${folder}/${i + 1} ${day}`;
      const files = await readdir(path.join(source, stand));
      const motor = files.includes("Vehicle.png");

      const parts = motor
        ? ["Vendor", "Vehicle", "Driver"]
        : ["Vendor", "Stall"];

      await sheet(
        `${id}/vendor-${i}`,
        parts.map((part) => `${stand}/${part}`),
        { width: motor ? 360 : 256 }
      );
    })
  );
};

/** One outfit: twenty people standing, then calling, eating and in the rain */
const outfit = (id, standing, poses) =>
  sheet(
    `walkers/${id}`,
    [
      standing,
      `Walkers/Poses/${poses}/Call`,
      `Walkers/Poses/${poses}/Eating`,
      `Walkers/Poses/${poses}/Umbrella`,
    ].flatMap(twenty),
    { height: 112 }
  );

await rm(OUT, { force: true, recursive: true });

await Promise.all(Object.entries(CITIES).map(city));

const flock = JSON.parse(
  await readFile(path.join(source, "Pigeons/Collection/index.json"), "utf-8")
);

const wings = ["Blue", "White", "Brown"].flatMap((colour) =>
  ["up", "glide", "down"].map((wing) => `Pigeons/Flight/${colour} ${wing}`)
);

await Promise.all([
  sheet(
    "pigeons",
    flock.map((name) => `Pigeons/Collection/${name}`),
    { width: 112 }
  ),
  sheet("flight", wings, {
    background: "#0000",
    fit: "contain",
    height: 112,
    width: 112,
  }),
  outfit("business", "Walkers/Business", "Business"),
  outfit("paris-casual", "Walkers/Paris/Casual", "Paris Casual"),
  outfit("paris-dressy", "Walkers/Paris/Fashion Week", "Paris Fashion Week"),
  outfit("phnom-penh-casual", "Walkers/Phnom Penh/Casual", "Phnom Penh Casual"),
  outfit(
    "phnom-penh-dressy",
    "Walkers/Phnom Penh/Elegant",
    "Phnom Penh Elegant"
  ),
  sheet("walkers/laptop", twenty("Walkers/Laptop"), { height: 112 }),
  sheet(
    "walkers/stride",
    Array.from({ length: 8 }, (_, i) => `Walkers/Stride/${i + 1}`),
    { width: 144 }
  ),
]);

const sorted = Object.fromEntries(
  Object.entries(sheets).toSorted(([a], [b]) => a.localeCompare(b))
);

await writeFile(
  "src/lib/riverfront/sheets.json",
  `${JSON.stringify({ sheets: sorted, trees })}\n`
);

const files = await readdir(OUT, { recursive: true, withFileTypes: true });

const sizes = await Promise.all(
  files
    .filter((entry) => entry.isFile())
    .map(async (entry) => {
      const file = path.join(entry.parentPath, entry.name);
      const { size } = await stat(file);

      return `${Math.round(size / 1024)} KB  ${file}`;
    })
);

console.info(sizes.join("\n"));
