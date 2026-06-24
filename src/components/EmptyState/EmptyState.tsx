import type { ReactNode } from "react";
import styles from "./empty.module.scss";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  body?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className={styles.empty} role="status">
      {icon && <div className={styles.empty__icon}>{icon}</div>}
      <div className={styles.empty__title}>{title}</div>
      {body && <div className={styles.empty__body}>{body}</div>}
      {action}
    </div>
  );
}
