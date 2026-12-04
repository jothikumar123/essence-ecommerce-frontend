
import { Routes, Route, Link } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FeaturedCategories from "./components/FeaturedCategories";
import BestSellers from "./components/BestSellers";
import RecentOrders from "./components/RecentOrders";
import BrandPromise from "./components/BrandPromise";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";

import Products from "./components/Products";
import Login from "./components/Login";
import Register from "./components/Register";

import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import CheckoutReview from "./components/CheckoutReview";

import OrderSuccess from "./components/OrderSuccess";
import MyOrders from "./components/MyOrders";
import OrderDetails from "./components/OrderDetails";
import OrderTracking from "./components/OrderTracking";
import MyAccount from "./components/MyAccount";

import SellerProducts from "./components/SellerProducts";
import SellerAddProduct from "./components/SellerAddProduct";
import SellerEditProduct from "./components/SellerEditProduct";
import SellerReviews from "./components/SellerReviews";
import Wishlist from "./pages/Wishlist";

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FeaturedCategories />
        <BestSellers />
        <RecentOrders />
        <BrandPromise />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}

function ProductsPage() {
  return (
    <>
      <Navbar />
      <main>
        <Products />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetails />} />

      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Shopping */}
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/checkout/review" element={<CheckoutReview />} />
      <Route path="/order-success" element={<OrderSuccess />} />

      {/* Customer account */}
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/order-details/:orderId" element={<OrderDetails />} />
      <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
      <Route path="/my-account" element={<MyAccount />} />

      {/* Seller pages */}
      <Route path="/seller/dashboard" element={<SellerProducts />} />
      <Route path="/seller/add-product" element={<SellerAddProduct />} />
      <Route path="/seller/edit-product/:id" element={<SellerEditProduct />} />
      <Route path="/seller/reviews" element={<SellerReviews />} />

      {/* 404 page */}
      <Route
        path="*"
        element={
          <div style={{ padding: "40px", textAlign: "center" }}>
            <h2>Page not found</h2>
            <Link to="/">Back to Home</Link>
          </div>
        }
      />

      <Route path="/wishlist" element={<Wishlist />} />

    </Routes>
  );
}

export default App;
