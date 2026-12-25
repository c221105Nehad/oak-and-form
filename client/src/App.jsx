import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { MotionConfig } from "framer-motion";
import { lazy } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import Layout from "@/components/layout/Layout";
import ProtectedRoute, { GuestRoute } from "@/routes/ProtectedRoute";

const Home = lazy(() => import("@/pages/Home"));
const Shop = lazy(() => import("@/pages/shop/Shop"));
const ProductDetails = lazy(() => import("@/pages/shop/ProductDetails"));
const Cart = lazy(() => import("@/pages/shop/Cart"));
const Checkout = lazy(() => import("@/pages/shop/Checkout"));
const OrderConfirmation = lazy(() => import("@/pages/shop/OrderConfirmation"));
const PaymentResult = lazy(() => import("@/pages/shop/PaymentResult"));
const Wishlist = lazy(() => import("@/pages/Wishlist"));
const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));
const AccountLayout = lazy(() => import("@/pages/user/AccountLayout"));
const Profile = lazy(() => import("@/pages/user/Profile"));
const Addresses = lazy(() => import("@/pages/user/Addresses"));
const Security = lazy(() => import("@/pages/user/Security"));
const Orders = lazy(() => import("@/pages/user/Orders"));
const OrderDetails = lazy(() => import("@/pages/user/OrderDetails"));
const About = lazy(() => import("@/pages/About"));
const Contact = lazy(() => import("@/pages/Contact"));
const FAQ = lazy(() => import("@/pages/FAQ"));
const ShippingPolicy = lazy(() =>
  import("@/pages/Policies").then((m) => ({ default: m.ShippingPolicy })),
);
const ReturnPolicy = lazy(() =>
  import("@/pages/Policies").then((m) => ({ default: m.ReturnPolicy })),
);
const PrivacyPolicy = lazy(() =>
  import("@/pages/Policies").then((m) => ({ default: m.PrivacyPolicy })),
);
const Terms = lazy(() =>
  import("@/pages/Policies").then((m) => ({ default: m.Terms })),
);
const NotFound = lazy(() => import("@/pages/NotFound"));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="shop" element={<Shop />} />
                <Route path="products/:slug" element={<ProductDetails />} />
                <Route path="cart" element={<Cart />} />
                <Route path="about" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="faq" element={<FAQ />} />
                <Route path="shipping-policy" element={<ShippingPolicy />} />
                <Route path="return-policy" element={<ReturnPolicy />} />
                <Route path="privacy-policy" element={<PrivacyPolicy />} />
                <Route path="terms" element={<Terms />} />

                <Route element={<GuestRoute />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route
                    path="reset-password/:token"
                    element={<ResetPassword />}
                  />
                </Route>

                <Route element={<ProtectedRoute />}>
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="checkout" element={<Checkout />} />
                  <Route
                    path="order-confirmation/:id"
                    element={<OrderConfirmation />}
                  />
                  <Route path="payment-result" element={<PaymentResult />} />
                  <Route path="account" element={<AccountLayout />}>
                    <Route index element={<Profile />} />
                    <Route path="addresses" element={<Addresses />} />
                    <Route path="security" element={<Security />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:id" element={<OrderDetails />} />
                  </Route>
                </Route>

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "#2b2a28",
                  color: "#faf7f2",
                  fontSize: "14px",
                  borderRadius: "2px",
                },
              }}
            />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
