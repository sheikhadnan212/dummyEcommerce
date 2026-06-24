import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

vi.mock("@/data/constants", () => ({
  STORAGE_KEYS: { cart: "nua.cart.v1" },
  API_BASE: "https://fakestoreapi.com",
  formatPrice: (v: number) => `$${v.toFixed(2)}`,
}));

import { useLocalStorage } from "@/hooks/useLocalStorage";

describe("useLocalStorage", () => {
  it("returns initial value when nothing stored", () => {
    localStorage.clear();
    const { result } = renderHook(() => useLocalStorage("x", "default"));
    expect(result.current[0]).toBe("default");
  });

  it("reads existing value from localStorage", () => {
    localStorage.setItem("x", JSON.stringify("saved"));
    const { result } = renderHook(() => useLocalStorage("x", "default"));
    expect(result.current[0]).toBe("saved");
  });

  it("writes new value to localStorage", () => {
    localStorage.clear();
    const { result } = renderHook(() => useLocalStorage<number>("n", 0));
    act(() => result.current[1](42));
    expect(JSON.parse(localStorage.getItem("n")!)).toBe(42);
  });

  it("resets to initial value", () => {
    localStorage.clear();
    const { result } = renderHook(() => useLocalStorage("n", 0));
    act(() => result.current[1](5));
    act(() => result.current[2]());
    expect(result.current[0]).toBe(0);
  });
});
