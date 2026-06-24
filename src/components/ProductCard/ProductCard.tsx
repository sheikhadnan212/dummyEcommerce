import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { Product } from "@/types";
import { useCart } from "@/stores/CartContext";
import { buildVariants } from "@/utils/variants";
import { formatPrice } from "@/data/constants";
import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./productCard.module.scss";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
  }, []);

  const variant = buildVariants(product);
  const firstColor = variant.colors[0];
  const firstSize = variant.sizes[0];
  const stockInfo = variant.matrix.find(
    (v) => v.color === firstColor && v.size === firstSize,
  );
  const soldOut = stockInfo?.state === "sold-out";

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut || busy) return;

    setBusy(true);
    window.setTimeout(() => {
      add({
        product,
        variant,
        color: firstColor,
        size: firstSize,
        quantity: 1,
      });
      setBusy(false);
      setAdded(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setAdded(false), 1400);
    }, 240);
  };

  const goToDetail = () => navigate(`/product/${product.id}`);

  return (
    <article className={styles.card}>
      <div
        className={styles.card__media}
        onClick={goToDetail}
        role="link"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            goToDetail();
          }
        }}
        aria-label={`View ${product.title}`}
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className={styles.card__img}
        />
      </div>
      <div className={styles.card__body}>
        <span className={styles.card__category}>{product.category}</span>
        <Link
          to={`/product/${product.id}`}
          className={styles.card__title}
          title={product.title}
        >
          {product.title}
        </Link>
        <div className={styles.card__priceRow}>
          <span className={styles.card__price}>{formatPrice(product.price)}</span>
        </div>
      </div>
      <div className={styles.card__actions}>
        <button
          type="button"
          className={`${styles.card__addBtn} ${
            added ? styles["card__addBtn--added"] : ""
          }`}
          onClick={quickAdd}
          disabled={soldOut || busy}
          aria-label={
            soldOut
              ? `${product.title} is sold out`
              : `Add ${product.title} to cart`
          }
        >
          {busy ? (
            <Spinner />
          ) : added ? (
            "Added"
          ) : soldOut ? (
            "Sold out"
          ) : (
            "Quick add"
          )}
        </button>
      </div>
    </article>
  );
}
