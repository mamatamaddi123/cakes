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
    <section className="relative pt-6 pb-10 md:pt-10 md:pb-16 overflow-hidden bg-[#f9fafb]">
      {/* Solid Red Sidebar (Theme Color) */}
      <div className="absolute top-0 left-0 w-24 md:w-32 lg:w-48 h-full bg-[#f5365c]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4">
        {/* Header - Aligned with the start of the white content area */}
        <div className="mb-8 md:mb-12 lg:mb-16 ml-16 md:ml-32 lg:ml-56">
          <h2
            className="text-3xl md:text-5xl font-extrabold tracking-tight"
            style={{ fontFamily: "'Times New Roman', Times, serif" }}
          >
            Our Categories
          </h2>
          <div className="w-16 h-1 bg-[#f5365c] mt-3 rounded-full" />
        </div>

        {/* Categories List - Single column on mobile, 2 on tablet, 3 on laptop */}
        <div className="flex flex-col space-y-4 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-x-6 md:gap-y-8 lg:gap-x-8 lg:gap-y-12 lg:ml-40 md:ml-16">
          {categories.map((item, index) => (
            <div
              key={item.category_id || index}
              onClick={() => navigate(`/category/${item.category_id}`)}
              className="group relative flex items-center cursor-pointer transition-all duration-300 hover:scale-[1.02]"
            >
              {/* Card Body - Displacement to the right for the sidebar/image */}
              <div className="ml-10 md:ml-12 lg:ml-16 flex-grow bg-white rounded-2xl shadow-lg flex items-center justify-between p-3 md:p-5 border border-gray-100/50">
                {/* Content Area - shifted right to make room for image */}
                <div className="pl-10 md:pl-14 lg:pl-16 xl:pl-20 flex-1 min-w-0 pr-2">
                  <h3
                    className="text-xs md:text-base lg:text-lg font-extrabold text-[#2d3436] tracking-tight line-clamp-2"
                    style={{ fontFamily: "'Times New Roman', Times, serif" }}
                  >
                    {item.category_name}
                  </h3>
                </div>

                {/* Circular Arrow Button */}
                <div className="bg-gray-50 group-hover:bg-[#f5365c]/10 transition-all duration-300 rounded-full p-1.5 md:p-2 lg:p-3 border border-gray-100 flex-shrink-0 ml-2">
                  <ChevronRight className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 text-[#f5365c]" />
                </div>
              </div>

              {/* Overlapping Image Container - Positioned to sit on sidebar edge */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-16 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full p-1 bg-white shadow-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-500 overflow-hidden border-2 border-white">
                <div className="w-full h-full rounded-full overflow-hidden">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.category_name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300 text-[10px] md:text-xs lg:text-sm italic font-medium pt-1">
                      No Image
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
