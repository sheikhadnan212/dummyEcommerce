import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/types";
import { API_BASE } from "@/data/constants";

interface ProductDetailState {
  product: Product | null;
  loading: boolean;
  error: string | null;
}

export function useProductDetail(id: number | string | undefined) {
  const [state, setState] = useState<ProductDetailState>({
    product: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (id === undefined || id === null || Number.isNaN(Number(id))) {
      setState({ product: null, loading: false, error: "Invalid product id." });
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const run = async () => {
      setState({ product: null, loading: true, error: null });
      try {
        const res = await fetch(`${API_BASE}/products/${id}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          if (res.status === 404) throw new Error("Product not found.");
          throw new Error(`Request failed: ${res.status}`);
        }
        const data = (await res.json()) as Product;
        if (cancelled) return;
        setState({ product: data, loading: false, error: null });
      } catch (err) {
        if (cancelled || (err as Error).name === "AbortError") return;
        setState({
          product: null,
          loading: false,
          error:
            err instanceof Error ? err.message : "Could not load product.",
        });
      }
    };

    run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id]);

  return useMemo(() => state, [state]);
}
