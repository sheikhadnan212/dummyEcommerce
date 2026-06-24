export type Category =
  | "electronics"
  | "jewelery"
  | "men's clothing"
  | "women's clothing";

export interface ProductRating {
  rate: number;
  count: number;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: Category;
  image: string;
  rating: ProductRating;
}

export type StockState = "in-stock" | "low-stock" | "sold-out";

export interface VariantStock {
  color: string;
  size: string;
  stock: number;
  state: StockState;
}

export interface ProductVariant {
  colors: string[];
  sizes: string[];
  matrix: VariantStock[];
  originalPrice?: number;
  brand: string;
}

export interface CartItem {
  id: string;
  productId: number;
  title: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
  maxStock: number;
}

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
  lastAddedAt: number | null;
}
