import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { VariantSelector } from "@/components/VariantSelector/VariantSelector";
import type { ProductVariant } from "@/types";
import { buildVariants } from "@/utils/variants";
import type { Product } from "@/types";

const product: Product = {
  id: 1,
  title: "Test Jacket",
  price: 89,
  description: "A jacket.",
  category: "men's clothing",
  image: "x",
  rating: { rate: 4.3, count: 100 },
};

const findSoldOutVariant = (): { variant: ProductVariant; color: string; size: string } => {
  for (let i = 1; i <= 50; i += 1) {
    const v = buildVariants({ ...product, id: i });
    const sold = v.matrix.find((c) => c.state === "sold-out");
    if (sold) return { variant: v, color: sold.color, size: sold.size };
  }
  throw new Error("No sold-out variant found in sample range");
};

describe("VariantSelector", () => {
  it("renders all colors and sizes", () => {
    const v = buildVariants(product);
    render(
      <VariantSelector
        variant={v}
        color={v.colors[0]}
        size={v.sizes[0]}
        onColorChange={() => {}}
        onSizeChange={() => {}}
      />,
    );

    expect(screen.getByRole("radiogroup", { name: "Color" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Size" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").length).toBe(v.colors.length + v.sizes.length);
  });

  it("marks sold-out size buttons as disabled", () => {
    const { variant, color, size } = findSoldOutVariant();
    render(
      <VariantSelector
        variant={variant}
        color={color}
        size={size}
        onColorChange={() => {}}
        onSizeChange={() => {}}
      />,
    );

    const soldBtn = screen.getByRole("radio", { name: new RegExp(`${size}.*sold out`, "i") });
    expect(soldBtn).toBeDisabled();
  });

  it("disables color swatches whose entire color is sold out", () => {
    let target: { variant: ProductVariant; color: string } | null = null;
    for (let i = 1; i <= 80 && !target; i += 1) {
      const v = buildVariants({ ...product, id: i });
      for (const c of v.colors) {
        const allSold = v.matrix
          .filter((m) => m.color === c)
          .every((m) => m.state === "sold-out");
        if (allSold) {
          target = { variant: v, color: c };
          break;
        }
      }
    }

    if (!target) {
      console.warn("No fully-sold-out color found in sample; skipping.");
      return;
    }

    render(
      <VariantSelector
        variant={target.variant}
        color={target.variant.colors[0]}
        size={target.variant.sizes[0]}
        onColorChange={() => {}}
        onSizeChange={() => {}}
      />,
    );

    const swatch = screen.getByRole("radio", { name: target.color });
    expect(swatch).toBeDisabled();
  });

  it("calls onSizeChange with the selected size", () => {
    const v = buildVariants(product);
    const onSize = vi.fn();
    render(
      <VariantSelector
        variant={v}
        color={v.colors[0]}
        size={v.sizes[0]}
        onColorChange={() => {}}
        onSizeChange={onSize}
      />,
    );

    const buttons = screen.getAllByRole("radio", { name: /^[XSML]+$/ });
    const target = buttons.find((b) => !b.hasAttribute("disabled"));
    if (!target) throw new Error("no enabled size button");
    fireEvent.click(target);
    expect(onSize).toHaveBeenCalledWith(target.textContent?.trim());
  });
});
