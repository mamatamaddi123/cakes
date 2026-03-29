import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { Search, ArrowLeft, Loader2, ShoppingBag, ChevronRight, Star, Sparkles, Filter, Package } from "lucide-react";
import { API_BASE_URL } from "../../config";

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get("query") || "";
  const categoryId = searchParams.get("category") || "all";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await axios.get(
          `${API_BASE_URL}/api/searchs?query=${encodeURIComponent(query)}&category=${categoryId}`
        );
        
        if (response.data.products) {
          setProducts(response.data.products);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error("Search error:", err);
        setError("Failed to fetch search results. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (query || categoryId !== "all") {
      fetchResults();
    } else {
      setLoading(false);
    }
  }, [query, categoryId]);

  const parseProductImages = (images) => {
    try {
      if (!images) return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
      if (Array.isArray(images)) return images;
      if (typeof images === "string") {
        try {
          const parsed = JSON.parse(images);
          return Array.isArray(parsed) ? parsed : [images];
        } catch {
          return images.includes(",") ? images.split(",").map((i) => i.trim()) : [images];
        }
      }
      return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
    } catch {
      return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] bg-white px-4">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin mb-4" />
        <span className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.4em]">Searching Store...</span>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-16 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-10">
          <div className="space-y-12">
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center text-slate-400 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Back</span>
            </button>

            <div className="space-y-4">
              <span className="text-green-600 font-bold text-[10px] uppercase tracking-[0.4em] block">Search Results</span>
              <h1 className="text-4xl md:text-6xl font-extralight text-slate-900 tracking-tighter leading-tight">
                Results for <span className="font-normal text-green-600 italic">"{query || "All"}"</span>
              </h1>
              <p className="text-slate-500 font-light text-lg max-w-xl">
                 We found {products.length} products matching your criteria.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-slate-400 bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100">
            <Filter className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Sort: Best Match</span>
          </div>
        </div>

        {/* Results Grid */}
        {products.length === 0 ? (
          <div className="py-24 text-center bg-slate-50 rounded-[3rem] space-y-8">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Package className="w-8 h-8 text-slate-200" />
            </div>
            <div className="space-y-2">
              <p className="text-slate-900 font-medium text-xl">No products found</p>
              <p className="text-slate-400 font-light text-base">Try adjusting your search query or category.</p>
            </div>
            <Link
              to="/"
              className="inline-block px-10 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all uppercase tracking-widest text-xs"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-10">
            {products.map((item, index) => {
              const images = parseProductImages(item.product_images);
              const firstImage = images[0];

              return (
                <Link
                  to={`/product/${item.product_id}`}
                  key={item.product_id}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="group block animate-in fade-in slide-in-from-bottom duration-1000 fill-mode-both"
                >
                  <div className="relative space-y-4 sm:space-y-6">
                    <div className="relative aspect-[4/5] bg-slate-50 rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden border border-slate-100 transition-all duration-700 group-hover:shadow-2xl group-hover:shadow-green-900/5 group-hover:-translate-y-2 group-hover:border-green-100 group-hover:bg-white">
                      <img
                        src={firstImage.startsWith('http') ? firstImage : `${API_BASE_URL}/uploads/products/${firstImage}`}
                        alt={item.product_name}
                        className="w-full h-full object-contain p-4 sm:p-10 transition-transform duration-[1.5s] group-hover:scale-110"
                        onError={(e) => (e.target.src = "https://placehold.co/400x400/f8fafc/94a3b8?text=Product")}
                      />
                      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
                        <span className="bg-white/90 backdrop-blur-md text-[7px] sm:text-[8px] font-bold text-slate-900 uppercase tracking-widest px-2 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-sm border border-white/50">
                          Fresh
                        </span>
                      </div>
                    </div>
                    <div className="text-center space-y-1 sm:space-y-2 px-1 sm:px-2">
                      <div className="flex items-center justify-center gap-1.5 text-green-500 mb-0.5 sm:mb-1">
                        <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                        <span className="text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">4.5 Rating</span>
                      </div>
                      <h3 className="text-base sm:text-xl font-normal text-slate-900 tracking-tight leading-tight truncate px-1 group-hover:text-green-600 transition-colors">
                        {item.product_name}
                      </h3>
                      <p className="text-lg sm:text-2xl font-light text-slate-900 tracking-tighter leading-none pt-1">₹{item.price}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Footer Accent */}
        <div className="mt-24 md:mt-32 pt-16 border-t border-slate-100 flex flex-col items-center gap-6 opacity-30">
          <Sparkles className="w-8 h-8 text-green-600" />
          <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-900">Vasmi Organic Excellence</p>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
