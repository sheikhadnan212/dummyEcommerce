import { useMemo, useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { ProductGrid } from "@/components/ProductGrid/ProductGrid";
import { Button } from "@/components/Button/Button";
import styles from "./productListingPage.module.scss";

function SkeletonCard() {
  return (
    <div className={styles.skeleton}>
      <div className={styles.skeleton__media} />
      <div className={styles.skeleton__line} />
      <div className={styles.skeleton__line} />
    </div>
  );
}

const CATEGORIES = [
  "all",
  "electronics",
  "jewelery",
  "men's clothing",
  "women's clothing",
] as const;

export function ProductListingPage() {
  const { products, loading, error } = useProducts();
  const [activeCat, setActiveCat] = useState<string>("all");

  const filtered = useMemo(() => {
    if (activeCat === "all") return products;
    return products.filter((p) => p.category === activeCat);
  }, [products, activeCat]);

  return (
    <div className={styles.listing}>
      <div className={styles.listing__header}>
        <div>
          <h1 className={styles.listing__title}>All products</h1>
          <div className={styles.listing__sub}>
            Curated goods, shipped fast.
          </div>
        </div>
        {!loading && !error && (
          <div className={styles.listing__count}>
            {filtered.length} item{filtered.length === 1 ? "" : "s"}
          </div>
        )}
      </div>

      {!loading && !error && products.length > 0 && (
        <div className={styles.listing__filters} role="tablist" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={activeCat === c}
              className={`${styles.chip} ${
                activeCat === c ? styles["chip--active"] : ""
              }`}
              onClick={() => setActiveCat(c)}
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className={styles.listing__loading} aria-live="polite">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className={styles.error} role="alert">
          <div className={styles.error__title}>Something went wrong</div>
          <div className={styles.error__body}>{error}</div>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className={styles.error}>
          <div className={styles.error__title}>No products in this category</div>
          <div className={styles.error__body}>
            Try a different filter.
          </div>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <ProductGrid products={filtered} />
      )}
    </div>
  );
}
