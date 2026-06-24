import { describe, expect, it, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { CartProvider, useCart } from "@/stores/CartContext";
import type { Product, ProductVariant } from "@/types";

const product: Product = {
  id: 42,
  title: "Test Shirt",
  price: 25,
  description: "x",
  category: "men's clothing",
  image: "img",
  rating: { rate: 4, count: 10 },
};

const variant: ProductVariant = {
  colors: ["Black", "White"],
  sizes: ["S", "M"],
  matrix: [
    { color: "Black", size: "S", stock: 5, state: "in-stock" },
    { color: "Black", size: "M", stock: 2, state: "low-stock" },
    { color: "White", size: "S", stock: 0, state: "sold-out" },
    { color: "White", size: "M", stock: 8, state: "in-stock" },
  ],
  brand: "TestCo",
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

beforeEach(() => {
  localStorage.clear();
});

describe("useCart", () => {
  it("starts empty", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.items).toHaveLength(0);
    expect(result.current.count).toBe(0);
    expect(result.current.subtotal).toBe(0);
  });

  it("adds an item and computes subtotal", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 2 });
    });
    expect(result.current.items).toHaveLength(1);
    expect(result.current.count).toBe(2);
    expect(result.current.subtotal).toBe(50);
  });

  it("merges duplicate lines instead of duplicating", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 1 });
    });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 2 });
    });
    expect(result.current.items).toHaveLength(1);
    expect(result.current.count).toBe(3);
  });

  it("caps quantity at variant stock", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 99 });
    });
    expect(result.current.items[0].quantity).toBe(5);
  });

  it("removes an item", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 1 });
    });
    const id = result.current.items[0].id;
    act(() => {
      result.current.remove(id);
    });
    expect(result.current.items).toHaveLength(0);
  });

  it("opens the drawer on add", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.isOpen).toBe(false);
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 1 });
    });
    expect(result.current.isOpen).toBe(true);
  });

  it("persists items to localStorage", () => {
    const { result, unmount } = renderHook(() => useCart(), { wrapper });
    act(() => {
      result.current.add({ product, variant, color: "Black", size: "S", quantity: 1 });
    });
    unmount();

    const raw = localStorage.getItem("nua.cart.v1");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed[0].productId).toBe(42);
  });
});
