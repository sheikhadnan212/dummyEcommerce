import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./button.module.scss";

type Variant = "primary" | "outline" | "ghost";
type Size = "md" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  loading = false,
  disabled,
  children,
  className,
  ...rest
}: ButtonProps) {
  const cls = [
    styles.button,
    variant === "outline" ? styles["button--outline"] : "",
    variant === "ghost" ? styles["button--ghost"] : "",
    size === "sm" ? styles["button--sm"] : "",
    block ? styles["button--block"] : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && (
        <span className={styles.button__spinner}>
          <Spinner invert={variant === "primary"} />
        </span>
      )}
      {children}
    </button>
  );
}
