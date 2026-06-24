import { describe, expect, it } from "vitest";
import type { Product, ProductVariant } from "@/types";
import { buildVariants, findStock } from "@/utils/variants";

const makeProduct = (id: number, overrides: Partial<Product> = {}): Product => ({
  id,
  title: `Test Product ${id}`,
  price: 29.9,
  description: "A test product.",
  category: "electronics",
  image: "https://example.com/img.png",
  rating: { rate: 4.2, count: 120 },
  ...overrides,
});

describe("buildVariants", () => {
  it("returns colors and sizes (at least one each)", () => {
    const v = buildVariants(makeProduct(1));
    expect(v.colors.length).toBeGreaterThan(0);
    expect(v.sizes.length).toBeGreaterThan(0);
    expect(v.matrix.length).toBe(v.colors.length * v.sizes.length);
  });

  it("is deterministic for the same product id", () => {
    const a = buildVariants(makeProduct(7));
    const b = buildVariants(makeProduct(7));
    expect(a).toEqual(b);
  });

  it("assigns a stock number and state to every cell", () => {
    const v = buildVariants(makeProduct(12));
    for (const cell of v.matrix) {
      expect(typeof cell.stock).toBe("number");
      expect(cell.stock).toBeGreaterThanOrEqual(0);
      if (cell.stock === 0) expect(cell.state).toBe("sold-out");
      else if (cell.stock <= 4) expect(cell.state).toBe("low-stock");
      else expect(cell.state).toBe("in-stock");
    }
  });

  it("generates at least one sold-out cell across a range of ids", () => {
    const ids = Array.from({ length: 30 }, (_, i) => i + 1);
    const anySoldOut = ids.some((id) =>
      buildVariants(makeProduct(id)).matrix.some((c) => c.state === "sold-out"),
    );
    expect(anySoldOut).toBe(true);
  });
});

describe("findStock", () => {
  it("returns the matching matrix cell", () => {
    const v: ProductVariant = buildVariants(makeProduct(3));
    const first = v.matrix[0];
    const got = findStock(v, first.color, first.size);
    expect(got).toEqual(first);
  });

  it("returns undefined for unknown combinations", () => {
    const v = buildVariants(makeProduct(3));
    expect(findStock(v, "does-not-exist", v.sizes[0])).toBeUndefined();
  });
});
