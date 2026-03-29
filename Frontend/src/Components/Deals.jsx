import { API_BASE_URL } from "../config";
import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  Tag,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Loader2,
  Star,
} from "lucide-react";
import Slider from "react-slick";
import axios from "axios";
import { useCart } from "../Context/CartContext";
import { useWishlist } from "../Context/wishlistContext";
import { Link } from "react-router-dom";



const API_URL = `${API_BASE_URL}/api/adminproducts/Products?is_deal=1&limit=50`;

const NextArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-red-500 hover:text-white transition"
  >
    <ChevronRight size={24} />
  </button>
);

const PrevArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow hover:bg-red-500 hover:text-white transition"
  >
    <ChevronLeft size={24} />
  </button>
);

const StarRating = ({ rating }) => {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${
            i < Math.floor(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-200"
          }`}
        />
      ))}
      <span className="text-[10px] text-gray-400 ml-1 font-semibold">
        {rating}
      </span>
    </div>
  );
};

export default function DealsSection() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart, cartItems } = useCart();
  const wishlistContext = useWishlist();
  const { addToWishlist, removeFromWishlist, isInWishlist } =
    wishlistContext || {};

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        setLoading(true);
        const response = await axios.get(API_URL);
        if (response.data.products) {
          // Map backend product structure to what Deals expects
          const mappedDeals = response.data.products.map(product => ({
            id: product.product_id,
            name: product.product_name,
            price: product.price,
            discount: product.discount,
            tax_rate: product.tax_rate,
            category: product.category_name,
            image: product.product_images?.[0] || "",
            rating: 4.5, // Default rating if not in DB
            product_id: product.product_id
          }));
          setDeals(mappedDeals);
        }
      } catch (err) {
        console.error("Error fetching deals:", err);
        setError("Failed to load deals. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDeals();
  }, []);

  const settings = {
    infinite: deals.length > 1,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    cssEase: "ease-in-out",
    pauseOnHover: true,
    variableWidth: true,
    swipeToSlide: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    accessibility: false,
  };

  // Utility to safely generate image URLs
  const getImageUrl = (image) => {
    if (!image) return "";
    // If it's already a full URL (from our updated controller), use it as is
    if (image.startsWith('http')) return image;
    return `${API_BASE_URL}/uploads/products/${image}`;
  };

  if (loading) {
    return (
      <div className="py-16 bg-gradient-to-b from-red-50 to-yellow-50 flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-red-500 mb-4" size={48} />
        <p className="text-gray-600 font-medium">
          Spicing up the best deals for you...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 bg-gradient-to-b from-red-50 to-yellow-50 text-center">
        <p className="text-red-500 font-medium">{error}</p>
      </div>
    );
  }

  if (deals.length === 0) {
    return null; // Don't show the section if there are no deals
  }

  return (
    <section className="py-16 bg-gradient-to-b from-red-50  to-yellow-50 w-full">
      {/* Heading */}
      <div className="text-center mb-12">
        <h2
          className="text-[clamp(1.75rem,5vw,3rem)] font-bold text-red-600 flex justify-center items-center gap-2"
          style={{ fontFamily: "'Times New Roman', Times, serif" }}
        >
          <Tag /> Today's Spicy Deals
        </h2>
        <p className="text-gray-600 mt-2 text-[clamp(0.875rem,2vw,1.1rem)]">
          Fresh spices with special discounts
        </p>
      </div>

      {/* Carousel */}
      <div className="max-w-[1600px] mx-auto px-[clamp(1rem,5vw,3rem)] relative">
        <Slider {...settings}>
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="px-2 focus:outline-none"
              style={{ width: "clamp(260px, 20vw, 320px)" }}
            >
              <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden group h-full flex flex-col">
                {/* Image */}
                <div className="relative overflow-hidden aspect-[4/3]">
                  <Link 
                    to={`/product-view/${deal.id}`} 
                    className="block h-full w-full group-hover:scale-110 transition duration-500"
                  >
                    <img
                      src={getImageUrl(deal.src || deal.image)}
                      alt={deal.name}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.src = "";
                      }}
                    />

                    {/* Discount badge */}
                    <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg z-10">
                      {deal.discount || 20}% OFF
                    </span>
                  </Link>

                  {/* Wishlist */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const productId = deal.id || deal.product_id;
                      if (isInWishlist && isInWishlist(productId)) {
                        removeFromWishlist(productId);
                      } else if (addToWishlist) {
                        addToWishlist({ id: productId, name: deal.name });
                      }
                    }}
                    className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow hover:scale-110 transition duration-300"
                  >
                    <Heart
                      size={16}
                      className={
                        isInWishlist && isInWishlist(deal.id || deal.product_id)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-500 hover:text-red-500"
                      }
                    />
                  </button>
                </div>

                {/* Info */}
                <div className="p-4 flex flex-col">
                  <div className="space-y-1">
                    <Link to={`/product-view/${deal.id}`}>
                      <h3
                        className="font-bold text-gray-800 line-clamp-2 min-h-[2.1rem] text-[clamp(0.95rem,1.2vw,1.1rem)] hover:text-red-600 transition-colors"
                        style={{ fontFamily: "'Times New Roman', Times, serif" }}
                      >
                        {deal.name}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between">
                      {deal.category && (
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">
                          {deal.category}
                        </p>
                      )}
                      <StarRating rating={deal.rating || 4.5} />
                    </div>
                  </div>

                  <div className="mt-auto">
                    {/* Price Section */}
                    <Link to={`/product-view/${deal.id}`} className="block hover:opacity-80 transition duration-200">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-red-600">
                          ₹
                          {(() => {
                            const price = Number(deal.price || 0);
                            const discount = Number(deal.discount || 0);
                            const taxRate = Number(deal.tax_rate || 0);

                            const priceAfterDiscount = discount > 0
                              ? price - (price * discount) / 100
                              : price;

                            const taxAmount = (priceAfterDiscount * taxRate) / 100;
                            return Math.floor(priceAfterDiscount + taxAmount);
                          })()}
                        </span>
                        {deal.discount > 0 ? (
                          <>
                            <span className="text-[10px] text-gray-400 line-through">
                              ₹{Math.floor(deal.price)}
                            </span>
                            <span className="text-[10px] text-green-600 font-bold bg-green-50 px-1 rounded border border-green-100">
                              {deal.discount}% OFF
                            </span>
                          </>
                        ) : (
                          <span className="text-[10px] text-gray-400">
                            Best Price
                          </span>
                        )}
                      </div>
                    </Link>

                    {/* Buttons */}
                    <div className="flex gap-2">
                    {cartItems?.some(
                      (item) =>
                        item.product_id === (deal.id || deal.product_id) ||
                        item.productId === (deal.id || deal.product_id),
                    ) ? (
                      <button
                        disabled
                        className="flex-1 bg-green-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition text-sm opacity-90 cursor-default"
                      >
                        <ShoppingCart size={16} />
                        Added
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          addToCart(
                            {
                              ...deal,
                              id: deal.id || deal.product_id,
                              isDealProduct: true,
                            },
                            1,
                          );
                        }}
                        className="flex-1 bg-red-500 text-white py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-red-600 transition text-sm"
                      >
                        <ShoppingCart size={16} />
                        Cart
                      </button>
                    )}

                    <button className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition">
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
      </div>
    </section>
  );
}
