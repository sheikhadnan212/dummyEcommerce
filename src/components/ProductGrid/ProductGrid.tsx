import type { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import styles from "./productGrid.module.scss";

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className={styles.grid} role="list">
      {products.map((p) => (
        <div key={p.id} role="listitem">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
