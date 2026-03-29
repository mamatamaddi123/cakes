import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from './Components/Header';
import ScrollToTop from './Components/ScrollToTop';
import { Loader2 } from 'lucide-react';

// Contexts
import { UserProvider } from './Context/UserContext';
import { CartProvider } from "./Context/CartContext";
import { WishlistProvider } from "./Context/wishlistContext";
import { AdminProvider } from './Context/AdminContext';

// Components
import AdminProtectedRoute from './Components/AdminProtectedRoute';
import AdminLayout from './Components/AdminLayout';
import PageMeta from './Components/PageMeta';
import Footer from './Components/Footer';

// Lazy Loaded Pages
const Home = lazy(() => import('./Pages/Home/Home'));
const Login = lazy(() => import('./Pages/LoginPage/Login'));
const Register = lazy(() => import('./Pages/RegisterPage/Register'));
const RequestReset = lazy(() => import('./Pages/ForgetPassword/RequestReset'));
const ResetOtp = lazy(() => import('./Pages/ForgetPassword/ResetOtp'));
const ResetPassword = lazy(() => import('./Pages/ForgetPassword/ResetPassword'));
const ProductsPage = lazy(() => import('./Pages/Products/Products'));
const UserProfile = lazy(() => import('./Pages/UserProfile/UserProfile'));
const SubCategories = lazy(() => import('./Pages/Categories/SubCategories'));
const SubCategoriesDetail = lazy(() => import('./Pages/Categories/SubCategoriesDetail'));
const FeaturedDetail = lazy(() => import('./Pages/FeaturedProduct/FeaturedDetail'));
const Wishlist = lazy(() => import('./Pages/Buttons/wishlist'));
const Cart = lazy(() => import('./Pages/Buttons/Cart'));
const AboutUs = lazy(() => import('./Pages/ThreeDots.jsx/AboutUs'));
const ContactUs = lazy(() => import('./Pages/ThreeDots.jsx/ContactUs'));
const TermsAndPrivacy = lazy(() => import('./Pages/ThreeDots.jsx/TermsAndPrivacy'));
const FAQS = lazy(() => import('./Pages/ThreeDots.jsx/FAQ'));
const LoginSummary = lazy(() => import('./Pages/OrderPlacedPage.jsx/LoginSummary'));
const AddressSummary = lazy(() => import('./Pages/OrderPlacedPage.jsx/AddressSummary'));
const Confirmation = lazy(() => import('./Pages/OrderPlacedPage.jsx/Confirmation'));
const OrderTracking = lazy(() => import('./Pages/ViewOrder/OrderTracking'));
const OrderDetailPage = lazy(() => import('./Pages/ViewOrder/OrderDetailPage/OrderDetailPage'));
const Blogs = lazy(() => import('./Pages/ThreeDots.jsx/Blogs'));
const OrderSummary = lazy(() => import('./Pages/OrderPlacedPage.jsx/OrderSummary'));
const ProductDetail = lazy(() => import('./Pages/Products/ProductDetail'));
const SearchPage = lazy(() => import('./Pages/Search/SearchPage'));
const TermsAndConditions = lazy(() => import('./Pages/ThreeDots.jsx/TermsAndConditions'));
const PrivacyPolicy = lazy(() => import('./Pages/ThreeDots.jsx/PrivacyPolicy'));
const RefundPolicy = lazy(() => import('./Pages/ThreeDots.jsx/RefundPolicy'));

// Admin Pages
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const CarouselManager = lazy(() => import('./admin/CarouselManager'));
const Products = lazy(() => import('./admin/pages/Products'));
const Categories = lazy(() => import('./admin/pages/categories'));
const Brands = lazy(() => import('./admin/pages/Brands'));
const Orders = lazy(() => import('./admin/pages/Orders'));
const Customers = lazy(() => import('./admin/pages/Customers'))
const Discounts = lazy(() => import('./admin/pages/Discounts'));
const Inventory = lazy(() => import('./admin/pages/Inventory'));
const Pincodes = lazy(() => import('./admin/pages/Pincodes'));
const Tax = lazy(() => import('./admin/pages/Tax'));
const Shipping = lazy(() => import('./admin/pages/Shipping'));
const DeliveryBoys = lazy(() => import('./admin/pages/DeliveryBoys'));
const StoreBilling = lazy(() => import('./admin/pages/StoreBilling'));
const Reports = lazy(() => import('./admin/pages/Reports'));
const CompanySettings = lazy(() => import('./admin/pages/CompanySettings'));
const BarcodeGenerator = lazy(() => import('./admin/pages/BarcodeGenerator'));
const DeliveryBoyDashboard = lazy(() => import('./Pages/DeliveryBoy/DeliveryBoyDashboard'));

import { useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

const LoadingFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white">
    <Loader2 className="animate-spin text-red-600 mb-4" size={48} />
    <p className="text-gray-500 font-medium animate-pulse text-lg">Loading your spice world...</p>
  </div>
);

const AppContent = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin') || location.pathname.startsWith('/delivery-boy');

  return (
    <>
      <PageMeta key={location.pathname} />
      <ScrollToTop />
      {!isAdminPath && <Header />}
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<RequestReset />} />
          <Route path="/reset-otp" element={<ResetOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/category/:categoryId" element={<SubCategories />} />
          <Route path="/product/:id" element={<SubCategoriesDetail />} />
          <Route path="/product-view/:id" element={<ProductDetail />} />
          <Route path="/featured-detail/:id" element={<FeaturedDetail />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/faq" element={<FAQS />} />
          <Route path="/terms" element={<TermsAndPrivacy />} />
          <Route path="/checkout-login" element={<LoginSummary />} />
          <Route path="/checkout-address" element={<AddressSummary />} />
          <Route path="/checkout-summary" element={<OrderSummary />} />
          <Route path="/checkout-confirmation" element={<Confirmation />} />
          <Route path="/order-tracking" element={<OrderTracking />} />
          <Route path="/order-detail/:orderId" element={<OrderDetailPage />} />
    
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/carousel" element={<CarouselManager />} />
              <Route path="/admin/products" element={<Products />} />
              <Route path="/admin/categories" element={<Categories />} />
              <Route path="/admin/brands" element={<Brands />} />
              <Route path="/admin/orders" element={<Orders />} />
              <Route path="/admin/customers" element={<Customers />} />
              <Route path="/admin/discounts" element={<Discounts />} />
              <Route path="/admin/inventory" element={<Inventory />} />
              <Route path="/admin/pincodes" element={<Pincodes />} />
              <Route path="/admin/tax" element={<Tax />} />
              <Route path="/admin/shipping" element={<Shipping />} />
              <Route path="/admin/delivery-boys" element={<DeliveryBoys />} />
              <Route path="/admin/store-billing" element={<StoreBilling />} />
              <Route path="/admin/reports" element={<Reports />} />
              <Route path="/admin/settings" element={<CompanySettings />} />
              <Route path="/admin/barcode" element={<BarcodeGenerator />} />
            </Route>
          </Route>

          {/* Delivery Boy Routes */}
          <Route element={<AdminProtectedRoute />}>
            <Route path="/delivery-boy/dashboard" element={<DeliveryBoyDashboard />} />
          </Route>
        </Routes>
      </Suspense>
      {!isAdminPath && <Footer />}
      <ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover={false}
        theme="light"
      />
    </>
  );
};

const App = () => {
  return (
    <div>
        <HelmetProvider>
            <UserProvider>
                <AdminProvider>
                <CartProvider>
                    <WishlistProvider>
            <Router>
                <AppContent />
            </Router>
            </WishlistProvider>
            </CartProvider>
            </AdminProvider>
            </UserProvider>
       </HelmetProvider>
    </div>
  )
}

export default App
