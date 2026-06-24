import type { Product, ProductVariant, VariantStock, StockState } from "@/types";
import {
  COLOR_POOL,
  SIZES,
  BRANDS,
  LOW_STOCK_THRESHOLD,
} from "@/data/constants";

const hashInt = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
};

const mulberry32 = (seed: number) => {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T>(arr: readonly T[], seed: number, count: number): T[] => {
  const rng = mulberry32(seed || 1);
  const idxs = Array.from({ length: arr.length }, (_, i) => i);
  for (let i = idxs.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
  }
  return idxs.slice(0, Math.min(count, arr.length)).map((i) => arr[i]);
};

const classify = (stock: number): StockState => {
  if (stock === 0) return "sold-out";
  if (stock <= LOW_STOCK_THRESHOLD) return "low-stock";
  return "in-stock";
};

export const buildVariants = (product: Product): ProductVariant => {
  const seed = hashInt(`p-${product.id}`);
  const colorCount = 2 + (seed % 3);
  const sizeCount = 3 + ((seed >> 4) % 3);
  const colors = pick(COLOR_POOL, seed, colorCount);
  const sizes = pick(SIZES, seed >> 8, sizeCount);
  const brand = BRANDS[seed % BRANDS.length];

  const matrix: VariantStock[] = [];
  colors.forEach((c) => {
    sizes.forEach((s) => {
      const subSeed = hashInt(`${product.id}-${c.name}-${s}`);
      const stock = subSeed % 9 === 0 ? 0 : 1 + (subSeed % 18);
      matrix.push({
        color: c.name,
        size: s,
        stock,
        state: classify(stock),
      });
    });
  });

  const hasSale = (seed >> 16) % 5 === 0;
  const originalPrice = hasSale
    ? Math.round((product.price * 1.2 + 4) * 100) / 100
    : undefined;

  return {
    colors: colors.map((c) => c.name),
    sizes,
    matrix,
    originalPrice,
    brand,
  };
};

export const colorHex = (name: string): string => {
  const found = COLOR_POOL.find((c) => c.name === name);
  return found ? found.hex : "#cccccc";
};

export const findStock = (
  variant: ProductVariant,
  color: string,
  size: string,
): VariantStock | undefined =>
  variant.matrix.find((v) => v.color === color && v.size === size);

export const firstAvailableColor = (variant: ProductVariant): string => {
  const available = variant.matrix.filter((v) => v.state !== "sold-out");
  if (available.length === 0) return variant.colors[0];
  return available[0].color;
};

export const firstAvailableSize = (
  variant: ProductVariant,
  color: string,
): string => {
  const forColor = variant.matrix.filter(
    (v) => v.color === color && v.state !== "sold-out",
  );
  if (forColor.length === 0) return variant.sizes[0];
  return forColor[0].size;
};
