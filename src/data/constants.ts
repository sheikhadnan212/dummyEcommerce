export const STORAGE_KEYS = {
  cart: "nua.cart.v1",
} as const;

export const API_BASE = "https://fakestoreapi.com";

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export const COLOR_POOL: Array<{ name: string; hex: string }> = [
  { name: "Black", hex: "#111111" },
  { name: "White", hex: "#f5f5f5" },
  { name: "Sand", hex: "#d8c4a8" },
  { name: "Olive", hex: "#4a5a3a" },
  { name: "Navy", hex: "#1e2a44" },
  { name: "Rust", hex: "#a8421c" },
  { name: "Slate", hex: "#475569" },
  { name: "Cream", hex: "#f1ead8" },
];

export const BRANDS = [
  "Northwind",
  "Atlas Goods",
  "Field & Co",
  "Mercer",
  "Halcyon",
  "Stowe",
  "Banner Supply",
  "Linden",
];

export const LOW_STOCK_THRESHOLD = 4;

export const QTY_MAX = 10;

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
