import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CartProvider } from "@/stores/CartContext";
import { Navbar } from "@/components/Navbar/Navbar";
import { CartDrawer } from "@/components/CartDrawer/CartDrawer";
import { ProductListingPage } from "@/pages/ProductListingPage/ProductListingPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage/ProductDetailPage";
import "@/styles/global.scss";

export function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div className="app">
          <Navbar />
          <main className="app__main">
            <Routes>
              <Route path="/" element={<ProductListingPage />} />
              <Route path="/product/:id" element={<ProductDetailPage />} />
              <Route path="*" element={<ProductListingPage />} />
            </Routes>
          </main>
          <CartDrawer />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
