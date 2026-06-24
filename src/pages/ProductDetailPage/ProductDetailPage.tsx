import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useProductDetail } from "@/hooks/useProductDetail";
import { useCart } from "@/stores/CartContext";
import { buildVariants, findStock, firstAvailableColor, firstAvailableSize } from "@/utils/variants";
import { formatPrice, QTY_MAX } from "@/data/constants";
import { ImageGallery } from "@/components/ImageGallery/ImageGallery";
import { VariantSelector } from "@/components/VariantSelector/VariantSelector";
import { QuantityPicker } from "@/components/QuantityPicker/QuantityPicker";
import { Button } from "@/components/Button/Button";
import styles from "./productDetailPage.module.scss";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { product, loading, error } = useProductDetail(id);
  const { add } = useCart();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [color, setColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const variant = useMemo(
    () => (product ? buildVariants(product) : null),
    [product],
  );

  useEffect(() => {
    if (!variant) return;

    const urlColor = searchParams.get("color");
    const urlSize = searchParams.get("size");

    const validColor =
      urlColor && variant.colors.includes(urlColor)
        ? urlColor
        : firstAvailableColor(variant);
    const validSize =
      urlSize && variant.sizes.includes(urlSize)
        ? urlSize
        : firstAvailableSize(variant, validColor);

    setColor(validColor);
    setSize(validSize);
    setQty(1);
  }, [variant, searchParams]);

  useEffect(() => {
    if (!color || !size) return;
    const next = new URLSearchParams(searchParams);
    next.set("color", color);
    next.set("size", size);
    setSearchParams(next, { replace: true });
  }, [color, size]);

  const stockInfo = variant && color && size
    ? findStock(variant, color, size)
    : undefined;
  const soldOut = stockInfo?.state === "sold-out";
  const lowStock = stockInfo?.state === "low-stock";
  const maxQty = Math.min(stockInfo?.stock ?? 1, QTY_MAX);

  useEffect(() => {
    if (qty > maxQty) setQty(Math.max(1, maxQty));
  }, [maxQty, qty]);

  if (loading) {
    return (
      <div className={styles.loading} aria-live="polite">
        <div className={styles.loading__skeleton}>
          <div className={styles.loading__media} />
          <div className={styles.loading__lines}>
            <div className={`${styles.loading__line} ${styles["loading__line--w30"]} ${styles["loading__line--h20"]}`} />
            <div className={`${styles.loading__line} ${styles["loading__line--w80"]}`} />
            <div className={`${styles.loading__line} ${styles["loading__line--w40"]}`} />
            <div className={`${styles.loading__line} ${styles["loading__line--w60"]}`} />
            <div className={`${styles.loading__line} ${styles["loading__line--w30"]}`} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product || !variant) {
    return (
      <div className={styles.error} role="alert">
        <div className={styles.error__title}>
          {error ?? "We couldn't find that product."}
        </div>
        <Button variant="outline" onClick={() => navigate("/")}>
          Back to catalog
        </Button>
      </div>
    );
  }

  const handleAdd = () => {
    if (!color || !size || soldOut || adding) return;
    setAdding(true);
    window.setTimeout(() => {
      add({ product, variant, color, size, quantity: qty });
      setAdding(false);
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1600);
    }, 260);
  };

  return (
    <div className={styles.detail}>
      <div className={styles.detail__media}>
        <ImageGallery images={[product.image]} alt={product.title} />
      </div>

      <div className={styles.detail__main}>
        <div className={styles.detail__breadcrumb}>
          <Link to="/">Home</Link>
          <span>/</span>
          <span>{product.category}</span>
        </div>

        <div className={styles.detail__brand}>{variant.brand}</div>
        <h1 className={styles.detail__title}>{product.title}</h1>

        <div className={styles.detail__priceRow}>
          <span className={styles.detail__price}>
            {formatPrice(product.price)}
          </span>
          {variant.originalPrice && (
            <>
              <span className={styles.detail__original}>
                {formatPrice(variant.originalPrice)}
              </span>
              <span className={styles.detail__saleTag}>Sale</span>
            </>
          )}
        </div>

        <div className={styles.detail__divider} />

        {color && size && (
          <VariantSelector
            variant={variant}
            color={color}
            size={size}
            onColorChange={(c) => {
              setColor(c);
              const nextSize = firstAvailableSize(variant, c);
              setSize(nextSize);
              setQty(1);
            }}
            onSizeChange={(s) => {
              setSize(s);
              setQty(1);
            }}
          />
        )}

        {lowStock && !soldOut && (
          <div className={styles.detail__stockNote}>
            Only {stockInfo?.stock} left in {color} / {size}.
          </div>
        )}

        <div className={styles.detail__actions}>
          <div className={styles.detail__cta}>
            <div className={styles.detail__qty}>
              <QuantityPicker
                value={qty}
                min={1}
                max={maxQty}
                onChange={setQty}
                ariaLabel="Quantity"
              />
            </div>
            <Button
              block
              onClick={handleAdd}
              disabled={soldOut}
              loading={adding}
            >
              {adding ? (
                "Adding"
              ) : added ? (
                "Added to cart"
              ) : soldOut ? (
                "Sold out"
              ) : (
                `Add to cart — ${formatPrice(product.price * qty)}`
              )}
            </Button>
          </div>
        </div>

        <div className={styles.detail__divider} />

        <div>
          <div className={styles.detail__descriptionTitle}>Details</div>
          <p className={styles.detail__description}>{product.description}</p>
        </div>

        <div className={styles.detail__meta}>
          <div className={styles.detail__metaRow}>
            <span className={styles.detail__metaKey}>SKU</span>
            <span className={styles.detail__metaVal}>
              NUA-{String(product.id).padStart(4, "0")}
            </span>
          </div>
          <div className={styles.detail__metaRow}>
            <span className={styles.detail__metaKey}>Category</span>
            <span className={styles.detail__metaVal} style={{ textTransform: "capitalize" }}>
              {product.category}
            </span>
          </div>
          <div className={styles.detail__metaRow}>
            <span className={styles.detail__metaKey}>Rating</span>
            <span className={styles.detail__metaVal}>
              {product.rating.rate.toFixed(1)} ({product.rating.count})
            </span>
          </div>
          <div className={styles.detail__metaRow}>
            <span className={styles.detail__metaKey}>Shipping</span>
            <span className={styles.detail__metaVal}>
              Free over $75 — else $6.95
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
