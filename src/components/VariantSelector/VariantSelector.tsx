import type { ProductVariant, StockState } from "@/types";
import { colorHex, findStock } from "@/utils/variants";
import styles from "./variantSelector.module.scss";

interface VariantSelectorProps {
  variant: ProductVariant;
  color: string;
  size: string;
  onColorChange: (color: string) => void;
  onSizeChange: (size: string) => void;
}

const sizeStateClass = (state: StockState): string => {
  if (state === "sold-out") return styles["sizeBtn--soldOut"];
  if (state === "low-stock") return styles["sizeBtn--low"];
  return "";
};

export function VariantSelector({
  variant,
  color,
  size,
  onColorChange,
  onSizeChange,
}: VariantSelectorProps) {
  const colorHasStock = variant.matrix.some(
    (v) => v.color === color && v.state !== "sold-out",
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className={styles.variant}>
        <div className={styles.variant__label}>
          <span>Color</span>
          <span className={styles.variant__value}>{color}</span>
        </div>
        <div className={styles.variant__row} role="radiogroup" aria-label="Color">
          {variant.colors.map((c) => {
            const anyStock = variant.matrix.some(
              (v) => v.color === c && v.state !== "sold-out",
            );
            const active = c === color;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={c}
                title={anyStock ? c : `${c} (sold out)`}
                className={`${styles.swatch} ${
                  active ? styles["swatch--active"] : ""
                }`}
                onClick={() => onColorChange(c)}
                disabled={!anyStock}
              >
                <span
                  className={styles.swatch__fill}
                  style={{ background: colorHex(c) }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.variant}>
        <div className={styles.variant__label}>
          <span>Size</span>
          <span className={styles.variant__value}>
            {!colorHasStock ? "Sold out" : size}
          </span>
        </div>
        <div className={styles.variant__row} role="radiogroup" aria-label="Size">
          {variant.sizes.map((s) => {
            const stock = findStock(variant, color, s);
            const state = stock?.state ?? "sold-out";
            const active = s === size;
            const cls = [
              styles.sizeBtn,
              sizeStateClass(state),
              active ? styles["sizeBtn--active"] : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={
                  state === "low-stock"
                    ? `${s}, ${stock?.stock} left`
                    : state === "sold-out"
                    ? `${s}, sold out`
                    : s
                }
                className={cls}
                onClick={() => onSizeChange(s)}
                disabled={state === "sold-out"}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
