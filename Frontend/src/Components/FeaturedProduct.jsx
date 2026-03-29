import { API_BASE_URL } from "../config";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import axios from "axios";
import { Loader2 } from "lucide-react";

export default function FeaturedSpices() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${API_BASE_URL}/api/adminproducts/Products?is_featured=1`,
        );
        if (response.data && response.data.products) {
          setProducts(response.data.products);
        }
      } catch (err) {
        console.error("Error fetching featured products:", err);
        setError("Failed to load featured products.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  // Utility to safely generate image URLs
  const getImageUrl = (images) => {
    if (!images) return "/api/placeholder/400/320";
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

    if (!img) return "/api/placeholder/400/320";
    return img.startsWith("http")
      ? img
      : `${API_BASE_URL}/uploads/products/${img}`;
  };

  if (loading) {
    return (
      <div className="bg-[#fff7ed] py-20 px-6 flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-red-700 mb-4" size={48} />
        <p className="text-gray-600 font-medium">
          Discovering exceptional spices for you...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#fff7ed] py-20 px-6 text-center">
        <p className="text-red-700 font-medium">{error}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return null; // Don't show the section if no featured products found
  }

  return (
    <section className="bg-[#fff7ed] py-4 md:py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-8 md:mb-14">
          <h2 className="text-2xl md:text-4xl font-bold text-red-700">
            Featured Cakes 🎂
          </h2>
          <p className="text-sm md:text-gray-600 mt-2 md:mt-3">
            Discover our premium quality cakes
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-8">
          {products.map((product) => (
            <Link
              to={`/product-view/${product.product_id}`}
              key={product.product_id}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden h-full flex flex-col"
              >
                <img
                  src={getImageUrl(product.product_images)}
                  alt={product.product_name}
                  className="h-40 md:h-56 w-full object-cover"
                  onError={(e) => {
                    e.target.src = "/api/placeholder/400/320";
                  }}
                />

                <div className="p-3 md:p-5 text-center flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-base md:text-xl font-semibold mb-1 md:mb-2 line-clamp-1">
                      {product.product_name}
                    </h3>
                    {product.price && (
                      <p className="text-red-700 font-bold text-sm md:text-lg mb-2 md:mb-3">
                        ₹{product.price}
                      </p>
                    )}
                  </div>

                  <button className="bg-red-600 text-white px-3 md:px-5 py-1.5 md:py-2 rounded-full hover:bg-red-700 transition w-full text-xs md:text-base">
                    View Details
                  </button>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
