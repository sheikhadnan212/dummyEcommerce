import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProductListingPage } from "@/pages/ProductListingPage/ProductListingPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage/ProductDetailPage";

export const router = createBrowserRouter([
  { path: "/", element: <ProductListingPage /> },
  { path: "/product/:id", element: <ProductDetailPage /> },
  { path: "*", element: <Navigate to="/" replace /> },
]);
