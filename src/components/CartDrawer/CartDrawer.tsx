import { useEffect } from "react";
import { useCart } from "@/stores/CartContext";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { QuantityPicker } from "@/components/QuantityPicker/QuantityPicker";
import { Button } from "@/components/Button/Button";
import { formatPrice, QTY_MAX } from "@/data/constants";
import styles from "./cartDrawer.module.scss";

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 7h12l1 13H5L6 7z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

export function CartDrawer() {
  const { items, isOpen, close, setQuantity, remove, subtotal, count, clear } =
    useCart();

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  const shipping = subtotal > 0 ? (subtotal >= 75 ? 0 : 6.95) : 0;
  const total = subtotal + shipping;

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles["overlay--open"] : ""}`}
        onClick={close}
        aria-hidden={!isOpen}
      />
      <aside
        className={`${styles.drawer} ${isOpen ? styles["drawer--open"] : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
      >
        <div className={styles.drawer__header}>
          <div>
            <span className={styles.drawer__title}>Your cart</span>
            <span className={styles.drawer__count}>
              {count === 0
                ? "Empty"
                : `${count} item${count === 1 ? "" : "s"}`}
            </span>
          </div>
          <button
            type="button"
            className={styles.drawer__close}
            onClick={close}
            aria-label="Close cart"
          >
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className={styles.drawer__empty}>
            <BagIcon />
            <div className={styles.drawer__emptyTitle}>Your cart is empty</div>
            <div className={styles.drawer__emptyBody}>
              Browse the catalog and add something you like.
            </div>
            <Button variant="outline" size="sm" onClick={close}>
              Continue shopping
            </Button>
          </div>
        ) : (
          <>
            <div className={styles.drawer__body}>
              {items.map((it) => (
                <div key={it.id} className={styles.line}>
                  <div className={styles.line__media}>
                    <img
                      src={it.image}
                      alt=""
                      className={styles.line__img}
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.line__info}>
                    <div className={styles.line__title}>{it.title}</div>
                    <div className={styles.line__meta}>
                      {it.color} / {it.size}
                    </div>
                    <div className={styles.line__price}>
                      {formatPrice(it.price)}
                    </div>
                    <div className={styles.line__row}>
                      <QuantityPicker
                        value={it.quantity}
                        min={1}
                        max={Math.min(it.maxStock || QTY_MAX, QTY_MAX)}
                        size="sm"
                        onChange={(q) => setQuantity(it.id, q)}
                        ariaLabel={`Quantity for ${it.title}`}
                      />
                      <button
                        type="button"
                        className={styles.line__remove}
                        onClick={() => remove(it.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={clear}
                style={{
                  alignSelf: "flex-start",
                  fontSize: 12,
                  color: "#71717a",
                  textDecoration: "underline",
                  textUnderlineOffset: 2,
                }}
              >
                Clear cart
              </button>
            </div>

            <div className={styles.summary}>
              <div className={styles.summary__row}>
                <span>Subtotal</span>
                <span className={styles.summary__value}>
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className={styles.summary__row}>
                <span>Shipping</span>
                <span className={styles.summary__value}>
                  {shipping === 0 ? "Free" : formatPrice(shipping)}
                </span>
              </div>
              <div className={`${styles.summary__row} ${styles["summary__row--total"]}`}>
                <span>Total</span>
                <span className={styles.summary__value}>
                  {formatPrice(total)}
                </span>
              </div>
              <div className={styles.summary__actions}>
                <Button block onClick={close}>
                  Checkout
                </Button>
                <Button variant="ghost" block size="sm" onClick={close}>
                  Continue shopping
                </Button>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
