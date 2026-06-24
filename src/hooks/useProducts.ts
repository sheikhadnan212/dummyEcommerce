import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/types";
import { API_BASE } from "@/data/constants";

interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

export function useProducts() {
  const [state, setState] = useState<ProductsState>({
    products: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const run = async () => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await fetch(`${API_BASE}/products`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = (await res.json()) as Product[];
        if (cancelled) return;
        setState({ products: data, loading: false, error: null });
      } catch (err) {
        if (cancelled || (err as Error).name === "AbortError") return;
        setState({
          products: [],
          loading: false,
          error:
            err instanceof Error ? err.message : "Could not load products.",
        });
      }
    };

    run();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return useMemo(() => state, [state]);
}
