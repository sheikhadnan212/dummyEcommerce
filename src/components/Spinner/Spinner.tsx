import styles from "./spinner.module.scss";

interface SpinnerProps {
  size?: "sm" | "lg";
  invert?: boolean;
  label?: string;
}

export function Spinner({ size = "sm", invert = false, label }: SpinnerProps) {
  const cls = [
    styles.spinner,
    size === "lg" ? styles["spinner--lg"] : "",
    invert ? styles["spinner--invert"] : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={cls} role="status" aria-label={label ?? "Loading"} />
  );
}
