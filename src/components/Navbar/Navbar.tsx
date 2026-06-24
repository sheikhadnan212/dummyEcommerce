import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/stores/CartContext";
import styles from "./navbar.module.scss";

function CartIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3h2l.4 2M7 13h11l2-8H5.4M7 13L5.4 5M7 13l-2 6h13" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </svg>
  );
}

export function Navbar() {
  const { count, open, lastAddedAt } = useCart();
  const [pulse, setPulse] = useState(false);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 360);
      prevCount.current = count;
      return () => clearTimeout(t);
    }
    prevCount.current = count;
  }, [count, lastAddedAt]);

  return (
    <header className={styles.nav}>
      <div className={styles.nav__inner}>
        <Link to="/" className={styles.nav__brand} aria-label="NUA home">
          NUA
          <span className={styles.nav__brandMark}>store</span>
        </Link>
        <div className={styles.nav__actions}>
          <button
            type="button"
            className={styles.nav__cartBtn}
            onClick={open}
            aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <CartIcon />
            {count > 0 && (
              <span
                className={`${styles.nav__badge} ${
                  pulse ? styles["nav__badge--pulse"] : ""
                }`}
                aria-hidden="true"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
