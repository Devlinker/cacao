export type FlavorId =
  | "mint-cacao"
  | "raspberry-almond"
  | "pistachio-crunch"
  | "salted-maple"
  | "espresso-nib";

export interface FlavorRecord {
  index: number;
  paddedIndex: string;
  id: FlavorId;
  name: string;
  isLongName: boolean;
  baseTone: string;
  tileTone: string;
  wrappedImage: string;
  bareImage: string;
  ingredientImage: string;
  priceCents: number;
}

export const FLAVORS: readonly FlavorRecord[] = [
  {
    index: 0,
    paddedIndex: "01",
    id: "mint-cacao",
    name: "Mint Cacao",
    isLongName: false,
    baseTone: "#264E40",
    tileTone: "#98AFA0",
    wrappedImage: "mint-cacao.webp",
    bareImage: "mint-cacao-bar.webp",
    ingredientImage: "ingredient-mint-cacao.webp",
    priceCents: 299,
  },
  {
    index: 1,
    paddedIndex: "02",
    id: "raspberry-almond",
    name: "Raspberry Almond",
    isLongName: true,
    baseTone: "#6A3344",
    tileTone: "#C9909E",
    wrappedImage: "raspberry-almond.webp",
    bareImage: "raspberry-almond-bar.webp",
    ingredientImage: "ingredient-raspberry-almond.webp",
    priceCents: 299,
  },
  {
    index: 2,
    paddedIndex: "03",
    id: "pistachio-crunch",
    name: "Pistachio Crunch",
    isLongName: true,
    baseTone: "#465236",
    tileTone: "#AABD87",
    wrappedImage: "pistachio-crunch.webp",
    bareImage: "pistachio-crunch-bar.webp",
    ingredientImage: "ingredient-pistachio.webp",
    priceCents: 299,
  },
  {
    index: 3,
    paddedIndex: "04",
    id: "salted-maple",
    name: "Salted Maple",
    isLongName: false,
    baseTone: "#70442F",
    tileTone: "#D3A17B",
    wrappedImage: "salted-maple.webp",
    bareImage: "salted-maple-bar.webp",
    ingredientImage: "ingredient-maple-caramel.webp",
    priceCents: 299,
  },
  {
    index: 4,
    paddedIndex: "05",
    id: "espresso-nib",
    name: "Espresso Nib",
    isLongName: false,
    baseTone: "#3B4156",
    tileTone: "#A3A6BC",
    wrappedImage: "espresso-nib.webp",
    bareImage: "espresso-nib-bar.webp",
    ingredientImage: "ingredient-espresso-nibs.webp",
    priceCents: 299,
  },
] as const;

export const PACK_PRICE_CENTS = 748;
export const SINGLE_PRICE_CENTS = 299;

export type SectionId = "flavors" | "unwrapped" | "shop" | "mix-a-pack";

export interface NavItem {
  id: SectionId;
  label: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "flavors", label: "Flavors" },
  { id: "unwrapped", label: "Unwrapped" },
  { id: "shop", label: "Shop" },
  { id: "mix-a-pack", label: "Mix a pack" },
] as const;

export interface ChapterSpec {
  index: number;
  number: string;
  line1: string;
  line2: string;
  icon: "leaf" | "sprout" | "heart" | "lightning";
  addedRotationDeg: number;
}

export const CHAPTERS: readonly ChapterSpec[] = [
  {
    index: 0,
    number: "01",
    line1: "Under the",
    line2: "wrapper",
    icon: "leaf",
    addedRotationDeg: 0,
  },
  {
    index: 1,
    number: "02",
    line1: "Meet the",
    line2: "crunch",
    icon: "sprout",
    addedRotationDeg: 180,
  },
  {
    index: 2,
    number: "03",
    line1: "Down to",
    line2: "the grain",
    icon: "heart",
    addedRotationDeg: 720,
  },
  {
    index: 3,
    number: "04",
    line1: "One last",
    line2: "spin",
    icon: "lightning",
    addedRotationDeg: 1440,
  },
] as const;

export interface FloatingIngredientSpec {
  id: string;
  image: string;
  alt: string;
  widthPct: number;
  stylePos: {
    left?: string;
    right?: string;
    top?: string;
    bottom?: string;
  };
  driftDuration: string;
  driftDelay: string;
}

export const FLOATING_INGREDIENTS: readonly FloatingIngredientSpec[] = [
  {
    id: "mint",
    image: "ingredient-mint-cacao.webp",
    alt: "",
    widthPct: 7.4,
    stylePos: { left: "8.4%", top: "11.4%" },
    driftDuration: "6s",
    driftDelay: "0s",
  },
  {
    id: "raspberry",
    image: "ingredient-raspberry-almond.webp",
    alt: "",
    widthPct: 5.9,
    stylePos: { left: "62.8%", top: "9.6%" },
    driftDuration: "6s",
    driftDelay: "-1.4s",
  },
  {
    id: "pistachio",
    image: "ingredient-pistachio.webp",
    alt: "",
    widthPct: 7.0,
    stylePos: { right: "10%", top: "10.8%" },
    driftDuration: "6s",
    driftDelay: "-2.8s",
  },
  {
    id: "maple",
    image: "ingredient-maple-caramel.webp",
    alt: "",
    widthPct: 6.3,
    stylePos: { left: "3.8%", bottom: "22%" },
    driftDuration: "6s",
    driftDelay: "-4.1s",
  },
  {
    id: "espresso",
    image: "ingredient-espresso-nibs.webp",
    alt: "",
    widthPct: 5.2,
    stylePos: { left: "18%", bottom: "8%" },
    driftDuration: "6s",
    driftDelay: "-5.2s",
  },
] as const;

export interface ParticlePieceSpec {
  index: number;
  image: string;
  widthUnit: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  releaseProgress: number;
}

export const PARTICLE_ORIGIN = { x: 540, y: 277 } as const;

const RAW_PARTICLE_GROUPS: ReadonlyArray<{
  image: string;
  widthUnit: number;
  waypoints: ReadonlyArray<readonly [number, number, number, number]>;
}> = [
  {
    image: "ingredient-maple-caramel.webp",
    widthUnit: 83,
    waypoints: [
      [938, 271, 1310, 263],
      [870, 397, 1270, 540],
      [757, 492, 1030, 720],
      [625, 535, 739, 765],
      [482, 533, 425, 745],
      [362, 501, 214, 680],
    ],
  },
  {
    image: "ingredient-espresso-nibs.webp",
    widthUnit: 35,
    waypoints: [
      [281, 438, 6, 591],
      [250, 352, 23, 425],
      [245, 276, 18, 281],
    ],
  },
  {
    image: "ingredient-pistachio.webp",
    widthUnit: 39,
    waypoints: [
      [278, 211, 68, 145],
      [349, 169, 190, 49],
      [409, 149, 324, -5],
    ],
  },
  {
    image: "ingredient-raspberry-almond.webp",
    widthUnit: 41,
    waypoints: [
      [472, 151, 469, -4],
      [522, 183, 596, 37],
      [548, 206, 676, 94],
    ],
  },
  {
    image: "ingredient-mint-cacao.webp",
    widthUnit: 46,
    waypoints: [
      [557, 244, 710, 186],
      [552, 266, 715, 259],
      [537, 289, 681, 329],
      [524, 301, 618, 371],
    ],
  },
];

export const PARTICLE_PIECES: readonly ParticlePieceSpec[] = (() => {
  const pieces: ParticlePieceSpec[] = [];
  let idx = 0;
  for (const group of RAW_PARTICLE_GROUPS) {
    for (const [x1, y1, x2, y2] of group.waypoints) {
      pieces.push({
        index: idx,
        image: group.image,
        widthUnit: group.widthUnit,
        x1,
        y1,
        x2,
        y2,
        releaseProgress: 0.018 + idx * 0.014,
      });
      idx += 1;
    }
  }
  return pieces;
})();

export function getBasePath(): string {
  const bp = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return bp && bp !== "/" ? bp.replace(/\/+$/, "") : "";
}

export function mediaUrl(filename: string): string {
  return `${getBasePath()}/media/${filename}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

