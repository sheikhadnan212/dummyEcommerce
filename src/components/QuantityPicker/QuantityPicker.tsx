import styles from "./quantityPicker.module.scss";

interface QuantityPickerProps {
  value: number;
  min?: number;
  max?: number;
  size?: "md" | "sm";
  onChange: (next: number) => void;
  ariaLabel?: string;
}

export function QuantityPicker({
  value,
  min = 1,
  max = 99,
  size = "md",
  onChange,
  ariaLabel = "Quantity",
}: QuantityPickerProps) {
  const cls = [styles.qty, size === "sm" ? styles["qty--sm"] : ""]
    .filter(Boolean)
    .join(" ");

  const decrement = () => onChange(Math.max(min, value - 1));
  const increment = () => onChange(Math.min(max, value + 1));

  return (
    <div className={cls} role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className={styles.qty__btn}
        onClick={decrement}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        &minus;
      </button>
      <span className={styles.qty__value} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={styles.qty__btn}
        onClick={increment}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
