import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, CartState, Product, ProductVariant } from "@/types";
import { STORAGE_KEYS } from "@/data/constants";
import { findStock } from "@/utils/variants";

interface AddToCartInput {
  product: Product;
  variant: ProductVariant;
  color: string;
  size: string;
  quantity: number;
}

interface CartContextValue extends CartState {
  add: (input: AddToCartInput) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
  toggle: () => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const lineId = (productId: number, color: string, size: string) =>
  `${productId}__${color}__${size}`;

const loadInitial = (): CartItem[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.cart);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v) => v && typeof v === "object" && v.id);
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitial);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState<number | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const add = useCallback((input: AddToCartInput) => {
    const { product, variant, color, size, quantity } = input;
    const stockInfo = findStock(variant, color, size);
    const maxStock = stockInfo?.stock ?? 0;
    const id = lineId(product.id, color, size);

    setItems((prev) => {
      const existing = prev.find((it) => it.id === id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, maxStock || 99);
        return prev.map((it) =>
          it.id === id ? { ...it, quantity: nextQty } : it,
        );
      }
      const item: CartItem = {
        id,
        productId: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        color,
        size,
        quantity: Math.min(quantity, maxStock || 99),
        maxStock,
      };
      return [...prev, item];
    });
    setLastAddedAt(Date.now());
    setIsOpen(true);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((it) => {
          if (it.id !== id) return it;
          const max = it.maxStock || 99;
          const next = Math.max(0, Math.min(quantity, max));
          return { ...it, quantity: next };
        })
        .filter((it) => it.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  const count = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + it.price * it.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      lastAddedAt,
      add,
      remove,
      setQuantity,
      clear,
      open,
      close,
      toggle,
      count,
      subtotal,
    }),
    [items, isOpen, lastAddedAt, add, remove, setQuantity, clear, open, close, toggle, count, subtotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
