import { API_BASE_URL } from "../config";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(
          `${API_BASE_URL}/api/categories/categories`,
        );
        setCategories(res.data.categories || []);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching categories:", err);
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const getImageUrl = (image) => {
    if (!image) return null;
    return image.startsWith("http")
      ? image
      : `${API_BASE_URL}/uploads/categories/${image}`;
  };

  if (loading) {
    return (
      <div className="py-24 text-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#700201] mx-auto"></div>
        <p className="mt-4 text-gray-500 font-medium">Curating flavors...</p>
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="relative pt-6 md:pt-11 pb-2 overflow-hidden bg-[#FFFAF5]">
      {/* Delicate Spice Bloom Background */}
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

      {/* Minimalist Top Border */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-orange-900/5 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
        {/* Simplified Heading */}
        <div className="text-center mb-4 md:mb-8">
          <h2
            className="text-2xl md:text-6xl font-bold text-gray-900 tracking-tight"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            Our Cakes <span className="text-[#700201]">Categories</span>
          </h2>
          <div className="w-16 md:w-20 h-1 bg-[#700201] mx-auto mt-2 md:mt-4 rounded-full" />
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2 sm:gap-8">
          {categories.map((item, index) => (
            <div
              key={item.category_id || index}
              onClick={() => navigate(`/category/${item.category_id}`)}
              className="group relative text-center transition-all duration-500 cursor-pointer"
            >
              {/* Circular Image Container */}
              <div className="relative w-full aspect-square rounded-full overflow-hidden bg-white border-2 border-[#700201] group-hover:border-[#700201] transition-all duration-500 shadow-sm hover:shadow-xl p-1 sm:p-2">
                <div className="w-full h-full rounded-full overflow-hidden">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.category_name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300 italic text-[10px] sm:text-xs">
                      No Image
                    </div>
                  )}
                </div>
              </div>

              {/* Name */}
              <h3
                className="mt-2 text-xs md:text-xl font-bold text-gray-900 group-hover:text-[#700201] transition-colors duration-300 uppercase tracking-wide"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                {item.category_name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}