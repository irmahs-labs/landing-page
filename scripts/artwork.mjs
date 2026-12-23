/** What the scripts that make pictures from Irma's artwork share */
const [folder] = process.argv.slice(2);

if (!folder) {
  throw new Error("Say where the artwork is");
}

/** The folder with Interface and Scenes, as given to the script */
export const source = folder;

/** The dock's icons at their largest, on a sharp screen */
export const TILE = 208;

/** A picture's name on the site: "Blue - Bar" is blue-bar */
export const slug = (name) => name.toLowerCase().replaceAll(/[^a-z]+/gu, "-");
