import type { CityId } from "@/lib/cities";

import data from "./sheets.json";

/** One picture, cut from its sheet once, ready to be drawn many times */
export type Art = HTMLCanvasElement;

export type TreeKind = "branch" | "bush" | "crown" | "flag" | "palm" | "sprig";

export interface Tree {
  art: Art;
  /** What it sways around: the foot of a crown, the stem of a sprig */
  ax: number;
  ay: number;
  kind: TreeKind;
  x: number;
  y: number;
}

export interface CityArt {
  background: HTMLImageElement;
  boats: readonly Art[];
  foreground: HTMLImageElement;
  trees: readonly Tree[];
  water: HTMLImageElement;
}

export interface BirdArt {
  /** Blue, white and brown: wings up, gliding and down for each */
  flight: readonly Art[];
  perched: readonly Art[];
}

/** The vendor, their stall or vehicle, and them at the wheel if it has one */
export interface VendorArt {
  driver?: Art;
  person: Art;
  stall: Art;
}

/** Where each picture sits on its sheet: x, y, width and height */
const SHEETS = new Map(Object.entries(data.sheets));

// SAFETY: scripts/riverfront-art.mjs copies each tree from Irma's anchors.json,
// where `kind` is always a TreeKind
const TREES = data.trees as Record<CityId, readonly Omit<Tree, "art">[]>;

export const canvasOf = (width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  return canvas;
};

export const contextOf = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("This browser can't draw on a canvas");
  }

  return context;
};

const loadImage = async (name: string) => {
  const image = new Image();
  image.src = `/riverfront/${name}.webp`;
  await image.decode();

  return image;
};

const cutSheet = async (name: string): Promise<Art[]> => {
  const image = await loadImage(name);

  return (SHEETS.get(name) ?? []).map(
    ([x = 0, y = 0, width = 1, height = 1]) => {
      const art = canvasOf(width, height);
      contextOf(art).drawImage(image, x, y, width, height, 0, 0, width, height);

      return art;
    }
  );
};

const cut = new Map<string, Promise<Art[]>>();

/** A sheet's pictures, fetched the first time they are asked for. */
export const loadSheet = (name: string): Promise<Art[]> => {
  const known = cut.get(name);

  if (known) {
    return known;
  }

  const loading = cutSheet(name);
  cut.set(name, loading);
  // A sheet that didn't arrive can be asked for again
  loading.catch(() => cut.delete(name));

  return loading;
};

export const loadCity = async (id: CityId): Promise<CityArt> => {
  const [background, water, foreground, trees, boats] = await Promise.all([
    loadImage(`${id}/background`),
    loadImage(`${id}/water`),
    loadImage(`${id}/foreground`),
    loadSheet(`${id}/trees`),
    loadSheet(`${id}/boats`),
  ]);

  return {
    background,
    boats,
    foreground,
    trees: TREES[id].flatMap((tree, i) => {
      const art = trees[i];

      return art ? [{ ...tree, art }] : [];
    }),
    water,
  };
};

export const loadBirds = async (): Promise<BirdArt> => {
  const [perched, flight] = await Promise.all([
    loadSheet("pigeons"),
    loadSheet("flight"),
  ]);

  return { flight, perched };
};

/** The day's vendor: 0 is Monday's. */
export const loadVendor = async (
  id: CityId,
  day: number
): Promise<VendorArt | null> => {
  const [person, stall, driver] = await loadSheet(`${id}/vendor-${day}`);

  return person && stall ? { driver, person, stall } : null;
};
