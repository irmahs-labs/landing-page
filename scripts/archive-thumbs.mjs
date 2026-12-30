// Makes the small copies of the archive's pictures, in public/archive/thumbs,
// for the buttons that pick one: node scripts/archive-thumbs.mjs
import { mkdir, readdir } from "node:fs/promises";

import sharp from "sharp";

const FOLDER = "public/archive";

await mkdir(`${FOLDER}/thumbs`, { recursive: true });

const names = await readdir(FOLDER);

await Promise.all(
  names
    .filter((name) => name.endsWith(".webp"))
    .map((name) =>
      sharp(`${FOLDER}/${name}`)
        .resize({ height: 128 })
        .webp({ quality: 70 })
        .toFile(`${FOLDER}/thumbs/${name}`)
    )
);
