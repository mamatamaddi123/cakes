import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Loader2,
  Package,
  Star,
  ShoppingCart,
  Eye,
  ChevronRight,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { useCart } from "../../Context/CartContext";

const SubCategories = () => {
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const { addToCart } = useCart();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, [categoryId]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      let url =
        categoryId === "all"
          ? `${API_BASE_URL}/api/adminproducts/Products?limit=100`
          : `${API_BASE_URL}/api/adminproducts/category/${categoryId}`;

      const res = await axios.get(url);

      if (categoryId === "all") {
        setCategory({ category_name: "All Products" });
        setProducts(res.data.products || []);
      } else {
        setCategory(res.data.category);
        setProducts(res.data.products || []);
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Failed to load products. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (images) => {
    if (!images)
      return "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=800";
    let img = "";
    try {
      const parsed =
        typeof images === "string" && images.startsWith("[")
          ? JSON.parse(images)
          : images;
      img = Array.isArray(parsed)
        ? parsed[0]
        : typeof images === "string"
          ? images
          : "";
    } catch (e) {
      img = images;
    }

    if (!img)
      return "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=800";
    return img.startsWith("http")
      ? img
      : `${API_BASE_URL}/uploads/products/${img}`;
  };

  if (loading)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ad1457] mx-auto"></div>
        <p className="mt-4 text-gray-500 font-medium font-plus-jakarta italic">
          Curating your selection...
        </p>
      </div>
    );

  if (error)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FFFAF5] px-6 text-center">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <Package size={40} className="text-[#ad1457]" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2 font-plus-jakarta">
          Something went wrong
        </h2>
        <p className="text-gray-500 mb-8 max-w-md">{error}</p>
        <button
          onClick={() => navigate("/")}
          className="px-8 py-3 bg-[#ad1457] text-white rounded-full font-bold uppercase tracking-widest hover:bg-[#5a0201] transition-all"
        >
          Return Home
        </button>
      </div>
    );

  return (
    <div className="relative min-h-screen bg-[#FFFAF5] pb-12">
      {/* Delicate Spice Bloom Background */}
      <div
        className="absolute inset-0 opacity-[0.3] pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 10% 10%, #fff4e6 0%, transparent 40%),
            radial-gradient(circle at 90% 15%, #fff9db 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, #fdf5f2 0%, transparent 60%),
            radial-gradient(circle at 20% 80%, #fff0f0 0%, transparent 40%),
            radial-gradient(circle at 80% 90%, #f7f1e6 0%, transparent 40%)
          `,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        {/* HEADER SECTION */}
        <div className="py-6 sm:py-10">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center text-gray-500 hover:text-[#ad1457] transition-colors mb-4 font-bold uppercase tracking-[0.2em] text-[10px]"
          >
            <ArrowLeft
              size={16}
              className="mr-2 group-hover:-translate-x-1 transition-transform"
            />
            Back to Explore
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 uppercase tracking-widest text-[#ad1457]">
            <div>
           
              <h1
                className="text-xl md:text-2xl font-bold text-gray-900 leading-tight"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                {category?.category_name}{" "}
                <span className="text-[#ad1457]">Collection</span>
              </h1>
              <div className="w-16 h-1 bg-[#ad1457] mt-3 rounded-full" />
             
            </div>
          
          </div>
        </div>

        {/* PRODUCTS GRID */}
        {products.length === 0 ? (
          <div className="text-center py-16 sm:py-24 bg-white/40 backdrop-blur-sm rounded-3xl border border-dashed border-[#ad1457]/20">
            <Package size={64} className="mx-auto text-[#ad1457]/20 mb-6" />
            <h3 className="text-xl font-bold text-gray-900 mb-2 font-plus-jakarta">
              No flavors found here yet
            </h3>
            <p className="text-gray-500 mb-8">
              We are constantly updating our collection with fresh spices.
            </p>
            <Link
              to="/products"
              className="px-8 py-3 bg-gray-900 text-white rounded-full font-bold uppercase tracking-widest hover:bg-[#ad1457] transition-all"
            >
              Explore All Categories
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-8">
            {products.map((product) => (
              <div
                key={product.product_id}
                className="group relative flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100/50"
              >
                {/* Image Container */}
                <Link
                  to={`/product-view/${product.product_id}`}
                  className="relative overflow-hidden bg-gray-50"
                >
                  <img
                    src={getImageUrl(product.product_images)}
                    alt={product.product_name}
                    className="w-full h-[200px] sm:h-[200px] object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />

                  {/* Overlay with Quick View Icon */}
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm p-3 rounded-full translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <Eye size={20} className="text-[#ad1457]" />
                    </div>
                  </div>

                  {/* Premium Badge */}
                  <span className="absolute top-4 left-4 bg-[#ad1457] text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                    Premium
                  </span>

                  {product.discount > 0 && (
                    <span className="absolute top-4 right-4 bg-orange-500 text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                      {product.discount}% OFF
                    </span>
                  )}
                </Link>

                {/* Info Container */}
                <div className="p-3 sm:p-4 flex-grow flex flex-col">
                  <div className="flex justify-between items-center mb-1 sm:mb-2">
                    <span className="text-[8px] sm:text-[10px] font-black text-[#ad1457]/60 uppercase tracking-widest font-plus-jakarta">
                      Authentic Spice
                    </span>
                    <div className="flex items-center text-yellow-500">
                      <Star size={12} fill="currentColor" />
                      <span className="ml-1 text-xs font-bold text-gray-400">
                        4.9
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/product-view/${product.product_id}`}
                    className="block group-hover:text-[#ad1457] transition-colors"
                  >
                    <h3
                      className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2 leading-tight line-clamp-2"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      {product.product_name}
                    </h3>
                  </Link>

                  <div className="mt-auto pt-2 sm:pt-4 flex flex-col gap-3 sm:gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-baseline gap-1 sm:gap-2">
                        <span
                          className="text-lg sm:text-xl font-black text-[#ad1457]"
                          style={{
                            fontFamily: "'Times New Roman', Times, serif",
                          }}
                        >
                          ₹
                          {(() => {
                            const price = Number(product.price || 0);
                            const discount = Number(product.discount || 0);
                            const taxRate = Number(product.tax_rate || 0);
                            
                            const priceAfterDiscount = discount > 0 
                              ? price - (price * discount) / 100 
                              : price;
                              
                            const taxAmount = (priceAfterDiscount * taxRate) / 100;
                            return Math.floor(priceAfterDiscount + taxAmount);
                          })()}
                        </span>
                        {product.discount > 0 && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{Math.floor(product.price)}
                          </span>
                        )}
                      </div>
                      {product.discount > 0 && (
                        <div className="flex items-center gap-1.5 opacity-60">
                           <div className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
                           <span className="text-[9px] font-bold text-orange-600 uppercase tracking-widest">
                             Save ₹{((product.price * product.discount) / 100).toFixed(0)}
                           </span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart(product, 1);
                      }}
                      className="w-full flex items-center justify-center gap-1 sm:gap-2 bg-[#ad1457] text-white py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:bg-[#5a0201] hover:shadow-lg transition-all active:scale-[0.98]"
                    >
                      <ShoppingCart
                        size={14}
                        className="sm:w-3.5 sm:h-3.5"
                        strokeWidth={2.5}
                      />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubCategories;
