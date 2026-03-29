import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";
import { ShoppingBag, ChevronRight, Star, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Slider from "react-slick";
import { useCart } from "../Context/CartContext";

// Utility to safely generate image URLs
const getImageUrl = (images) => {
  if (!images || images.length === 0)
    return "https://placehold.co/400x400/f8fafc/94a3b8?text=Product";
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

  if (!img) return "https://placehold.co/400x400/f8fafc/94a3b8?text=Product";
  return img.startsWith("http")
    ? img
    : `${API_BASE_URL}/uploads/products/${img}`;
};

// Slider Settings
const sliderSettings = {
  dots: false,
  infinite: true,
  speed: 1000,
  slidesToShow: 4,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 4000,
  arrows: false,
  pauseOnHover: true,
  cssEase: "cubic-bezier(0.4, 0, 0.2, 1)",
  responsive: [
    {
      breakpoint: 1280,
      settings: { slidesToShow: 3.2 },
    },
    {
      breakpoint: 1024,
      settings: { slidesToShow: 2.5 },
    },
    {
      breakpoint: 768,
      settings: { slidesToShow: 1.5, centerMode: true, centerPadding: "40px" },
    },
    {
      breakpoint: 480,
      settings: { slidesToShow: 1.1, centerMode: true, centerPadding: "20px" },
    },
  ],
};

const ProductShowcase = ({
  title = "Signature",
  highlight = "Cakes",
  subtitle = "Sweet Masterpieces",
  endpoint = "/api/adminproducts/Products?limit=10",
  bgClass = "bg-slate-50/50",
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchLatestProducts = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`);
        const data = await res.json();
        if (data.products) {
          setProducts(data.products);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestProducts();
  }, [endpoint]);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  if (loading || products.length === 0) return null;

  return (
    <section className={`py-12 md:py-24 ${bgClass} overflow-hidden relative`}>
      {/* Decorative Blur */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-rose-100/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        <div className="flex flex-col md:flex-row items-end justify-between mb-12 md:mb-20 gap-8">
          <div className="space-y-6 animate-in fade-in slide-in-from-left duration-1000">
            <div className="flex items-center gap-4">
              <div className="w-12 h-[1px] bg-rose-600"></div>
              <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.5em]">{subtitle}</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-extralight text-slate-900 tracking-tighter leading-[0.9]">
              {title} <br className="hidden md:block" /> our <span className="font-normal text-rose-600 italic">{highlight}</span>
            </h2>
          </div>
          
          <button 
            onClick={() => navigate('/category/all')}
            className="group flex items-center gap-6 text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400 hover:text-rose-600 transition-all duration-700"
          >
            Discover All
            <div className="w-16 h-16 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-[#1B1E2B] group-hover:text-white group-hover:border-[#1B1E2B] transition-all duration-500 shadow-sm">
              <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>

        <div className="product-slider-wrapper animate-in fade-in slide-in-from-bottom duration-1000 delay-300">
          <Slider {...sliderSettings}>
            {products.map((product) => (
              <div key={product.product_id} className="px-5 pb-20 outline-none">
                <div className="group relative bg-white rounded-[4rem] p-6 md:p-8 border border-white transition-all duration-700 hover:shadow-[0_50px_100px_-30px_rgba(27,30,43,0.15)] hover:-translate-y-6">
                  {/* Image Container */}
                  <div className="relative aspect-[4/5] rounded-[3.5rem] bg-[#FAF9F6] overflow-hidden mb-10 transition-all duration-700 group-hover:bg-white border border-transparent group-hover:border-rose-100/50">
                    <img
                      src={getImageUrl(product.product_images)}
                      alt={product.product_name}
                      className="w-full h-full object-cover transition-all duration-[2s] ease-out group-hover:scale-110"
                      onClick={() => navigate(`/product/${product.product_id}`)}
                      style={{ cursor: 'pointer' }}
                      onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=1000&auto=format&fit=crop"; }}
                    />
                    
                    {/* Badge */}
                    <div className="absolute top-8 left-8 py-2 px-4 bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-white/50 opacity-0 -translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-700 delay-100">
                       <span className="text-[8px] font-black uppercase tracking-widest text-[#1B1E2B]">House Signature</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.3em] group-hover:text-rose-600 transition-colors duration-500">
                        {product.category_name || "Daily Baked"}
                      </span>
                      <div className="flex items-center gap-2">
                        <Star className="w-3 h-3 text-rose-500 fill-current" />
                        <span className="text-[10px] font-black text-[#1B1E2B]">4.9</span>
                      </div>
                    </div>
                    
                    <h3 className="text-2xl font-light text-[#1B1E2B] truncate tracking-tight group-hover:text-rose-600 transition-colors duration-500">
                      {product.product_name}
                    </h3>
                    
                    <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-6">
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Curation Total</p>
                        <p className="text-3xl font-extralight text-[#1B1E2B] tracking-tighter italic">
                          ₹{product.price}
                        </p>
                      </div>
                      
                      <button 
                        onClick={() => handleAddToCart(product)}
                        className="w-16 h-16 rounded-[2rem] bg-[#1B1E2B] text-white hover:bg-rose-600 transition-all duration-700 shadow-2xl shadow-slate-900/20 active:scale-90 flex items-center justify-center group/btn"
                      >
                        <ShoppingBag className="w-6 h-6 group-hover/btn:scale-110 group-hover/btn:rotate-12 transition-all" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Slider>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .product-slider-wrapper .slick-list {
          overflow: visible;
        }
        .product-slider-wrapper .slick-track {
           display: flex !important;
        }
        .product-slider-wrapper .slick-slide {
           height: inherit !important;
        }
        .product-slider-wrapper .slick-slide > div {
           height: 100%;
        }
      `}} />
    </section>
  );
};

export default ProductShowcase;
