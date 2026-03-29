import { API_BASE_URL } from "../config";
import React, { useState, useEffect } from "react";
import { ShoppingCart, Eye, Check } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import axios from "axios";
import { useCart } from "../Context/CartContext";

export default function SpicesProducts({ limit = 10 }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, cartItems } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/adminproducts/Products?limit=${limit}`
        );
        setProducts(res.data.products);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching products:", err);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [limit]);

  // ✅ Image handler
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

  // ✅ Loader
  if (loading) {
    return (
      <div className="py-24 text-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ad1457] mx-auto"></div>
        <p className="mt-4 text-gray-500 font-medium">
          Loading fresh cakes...
        </p>
      </div>
    );
  }

  return (
    <section className="relative pt-4 pb-10 overflow-hidden bg-[#FFFAF5]">
      {/* 🌸 Background */}
      <div
        className="absolute inset-0 opacity-[0.4]"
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

      {/* Top Border */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-pink-500/10 to-transparent" />

      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 relative">
        {/* 🧁 Heading */}
        <div className="text-center mb-10 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <span className="text-[#ad1457] font-semibold tracking-[0.3em] uppercase text-xs sm:text-sm mb-3 block">
              Luxury Collection
            </span>

            <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">
              Our Premium Cakes
            </h2>

            <div className="flex items-center justify-center gap-4">
              <div className="h-[2px] w-12 bg-gradient-to-r from-transparent to-[#ad1457]" />
              <div className="w-3 h-3 rotate-45 border-2 border-[#ad1457]" />
              <div className="h-[2px] w-12 bg-gradient-to-l from-transparent to-[#ad1457]" />
            </div>
          </motion.div>
        </div>

        {/* 🛒 Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-5 sm:gap-8">
          {products.map((product) => (
            <div
              key={product.product_id}
              className="group relative flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100/50"
            >
              {/* 🖼 Image */}
              <Link
                to={`/product-view/${product.product_id}`}
                className="relative overflow-hidden bg-gray-50"
              >
                {/* 🏷 Discount Badge */}
                {product.discount > 0 && (
                  <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-red-600 to-pink-600 text-white text-[11px] font-black px-2.5 py-1 rounded-lg shadow-lg uppercase tracking-wider">
                    {product.discount}% OFF
                  </div>
                )}

                <img
                  src={getImageUrl(product.product_images)}
                  alt={product.product_name}
                  className="w-full h-[160px] sm:h-[180px] md:h-[200px] lg:h-[220px] xl:h-[240px] object-cover group-hover:scale-110 transition-transform duration-700"
                />

                {/* 👁 Hover */}
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <div className="bg-white p-3 rounded-full">
                    <Eye size={18} className="text-[#ad1457]" />
                  </div>
                </div>
              </Link>

              {/* 📦 Content */}
              <div className="p-3 sm:p-4 lg:p-5 flex flex-col flex-grow">
                <Link
                  to={`/product-view/${product.product_id}`}
                  className="hover:text-[#ad1457]"
                >
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 line-clamp-2">
                    {product.product_name}
                  </h3>
                </Link>

                {/* 💰 Price */}
                <div className="mt-auto pt-3 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg sm:text-xl font-bold text-[#ad1457]">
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
                      <span className="text-sm text-gray-400 line-through">
                        ₹{Math.floor(product.price)}
                      </span>
                    )}
                  </div>

                  {/* 🛒 Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product, 1);
                    }}
                    className={`w-full flex items-center justify-center gap-2 py-2 sm:py-3 rounded-lg text-xs sm:text-sm font-bold uppercase tracking-wide transition active:scale-[0.97] ${
                      cartItems.some(
                        (item) =>
                          (item.product_id || item.productId) ===
                          product.product_id,
                      )
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-[#ad1457] text-white hover:bg-[#880e4f]"
                    }`}
                  >
                    {cartItems.some(
                      (item) =>
                        (item.product_id || item.productId) ===
                        product.product_id,
                    ) ? (
                      <>
                        <Check size={14} />
                        Added
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={14} />
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}