import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Heart,
  ArrowLeft,
  Star,
  Share2,
  Truck,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  X,
  Maximize2,
  Scale,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Undo2,
  Info,
  Clock,
  Sparkles,
  Flame,
  Wind,
  ShieldCheck,
  Plus,
  Minus,
} from "lucide-react";
import { useCart } from "../../Context/CartContext";
import { useWishlist } from "../../Context/wishlistContext";
import { UserContext } from "../../Context/UserContext";
import { toast } from "react-toastify";
import axios from "axios";
import { API_BASE_URL } from "../../config";

// ⭐ StarRating Component
const StarRating = ({ rating }) => {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < rating ? "fill-[#700201] text-[#700201]" : "text-slate-200"}`}
        />
      ))}
    </div>
  );
};

// 👤 User Avatar Component
const UserAvatar = ({ user, size = "md" }) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-[8px]",
    md: "w-10 h-10 text-[10px]",
    lg: "w-12 h-12 text-xs",
  };
  const initials = user?.name?.charAt(0) || user?.fullname?.charAt(0) || "U";

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm relative overflow-hidden`}
    >
      {user?.image ? (
        <img
          src={user.image}
          alt={user.name}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-slate-400 font-bold uppercase tracking-widest">
          {initials}
        </span>
      )}
    </div>
  );
};

// 🖼️ Luxury Boutique Image Modal Component
const ImageModal = ({ images, currentIndex, onClose, onNext, onPrev, setIndex, product }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-white/95 backdrop-blur-3xl z-[1000] flex flex-col items-center justify-between p-4 lg:p-8 animate-in fade-in zoom-in-95 duration-500">
      {/* Top Header Boutique Overlay */}
      <div className="w-full flex items-center justify-between z-10 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-300 mb-0.5">Heritage Collection</span>
            <h2 className="text-slate-900 text-xl font-bold tracking-tight" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
              {product?.name || "Product Masterpiece"}
            </h2>
          </div>
          <div className="hidden lg:flex h-8 w-px bg-slate-100" />
          <div className="hidden lg:flex flex-col">
             <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Current Valuation</span>
             <span className="text-sm font-bold text-[#700201]" style={{ fontFamily: "'Times New Roman', Times, serif" }}>₹{product?.price || 0}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success("Design link secured");
            }}
            className="w-10 h-10 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-full flex items-center justify-center transition-all border border-slate-100 group active:scale-90"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-slate-900 hover:bg-black text-white rounded-full flex items-center justify-center shadow-lg shadow-black/10 transition-all border border-black/5 group active:scale-90"
          >
            <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
          </button>
        </div>
      </div>

      {/* Main High-Resolution Image Container */}
      <div className="relative flex-grow w-full flex items-center justify-center my-4 group/main">
        <button
          onClick={onPrev}
          className="absolute left-0 lg:left-4 w-12 h-12 bg-white hover:bg-slate-50 text-slate-900 rounded-2xl flex items-center justify-center shadow-xl shadow-black/5 transition-all border border-slate-100 disabled:opacity-0 active:scale-95 z-20"
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={onNext}
          className="absolute right-0 lg:right-4 w-12 h-12 bg-white hover:bg-slate-50 text-slate-900 rounded-2xl flex items-center justify-center shadow-xl shadow-black/5 transition-all border border-slate-100 disabled:opacity-0 active:scale-95 z-20"
          disabled={currentIndex === images.length - 1}
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <div className="relative max-w-5xl w-full h-full flex items-center justify-center p-2 lg:p-6 overflow-hidden">
           {/* Boutique Decorative Glow */}
           <div className="absolute inset-0 bg-[#700201]/5 rounded-full blur-[160px] -z-10" />
           
           <img
            src={images[currentIndex]}
            alt=""
            className="max-w-full max-h-[70vh] object-contain rounded-2xl shadow-[0_32px_128px_-32px_rgba(0,0,0,0.15)] transition-all duration-700 animate-in zoom-in-95 ease-out"
          />
          
          {/* Elegant Image Badge */}
          <div className="absolute top-10 left-10 hidden lg:flex items-center gap-3 animate-in slide-in-from-left duration-700 delay-300">
             <div className="bg-white/90 backdrop-blur-md border border-slate-100 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
                <div className="w-10 h-10 rounded-xl bg-[#700201]/5 flex items-center justify-center text-[#700201]">
                   <Maximize2 className="w-4 h-4" />
                </div>
                <div>
                   <p className="text-[10px] font-bold text-slate-900 tracking-tight uppercase">Master View</p>
                   <p className="text-[9px] text-slate-400 font-medium">Original Texture Preservation</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Bottom Curated Navigation */}
      <div className="w-full flex flex-col items-center gap-5 z-10 animate-in slide-in-from-bottom duration-700 pb-2">
        {/* Boutique Thumbnails */}
        {images.length > 0 && (
          <div className="flex items-center gap-2.5 p-1.5 bg-slate-50/50 backdrop-blur-sm border border-slate-100 rounded-3xl max-w-full overflow-x-auto no-scrollbar shadow-inner">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setIndex(idx)}
                className={`relative w-12 h-12 rounded-2xl overflow-hidden flex-shrink-0 transition-all duration-500 ${
                  currentIndex === idx 
                    ? "ring-2 ring-slate-900 ring-offset-4 ring-offset-white scale-105 shadow-2xl" 
                    : "opacity-40 hover:opacity-100 grayscale hover:grayscale-0"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-8 text-slate-300 text-[10px] font-black uppercase tracking-[0.5em]">
          <span className="flex items-center gap-3">
             <span className="text-slate-900 font-serif italic text-lg">{currentIndex + 1}</span>
             <div className="w-8 h-[1px] bg-slate-200" />
             <span className="text-slate-400">{images.length}</span>
          </span>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex items-center gap-2 text-slate-500 font-bold group cursor-default">
             <Sparkles className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
             <span className="pt-0.5">Heritage Detail View</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SubCategoriesDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useContext(UserContext);
  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } =
    useWishlist();

  const [product, setProduct] = useState(null);
  const [availableUnits, setAvailableUnits] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (product && wishlist) {
      setIsWishlisted(isInWishlist(product.id));
    }
  }, [product, wishlist, isInWishlist]);

  const parseImages = (images) => {
    try {
      if (!images)
        return ["https://placehold.co/800x800/f8fafc/94a3b8?text=Product"];
      if (Array.isArray(images))
        return images.length > 0
          ? images
          : ["https://placehold.co/800x800/f8fafc/94a3b8?text=Product"];
      const parsed = typeof images === "string" ? JSON.parse(images) : images;
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed.map((img) =>
            img.startsWith("http")
              ? img
              : `${API_BASE_URL}/uploads/products/${img}`,
          )
        : ["https://placehold.co/800x800/f8fafc/94a3b8?text=Product"];
    } catch {
      return ["https://placehold.co/800x800/f8fafc/94a3b8?text=Product"];
    }
  };

  const fetchProduct = async (productId) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${API_BASE_URL}/api/adminproducts/products/${productId}`,
      );
      const p = res.data;

      const productData = {
        id: p.product_id || p.id,
        name: p.product_name || p.name,
        price: p.price,
        discount: p.discount || 0,
        tax_rate: p.tax_rate || 0,
        unit_prices: p.unit_prices,
        images: parseImages(p.product_images || p.images),
        description: p.description,
        rating: p.rating || 5,
        category_name: p.category_name || "Premium Collection",
      };

      setProduct(productData);

      const unitsResponse = await axios
        .get(`${API_BASE_URL}/api/units`)
        .catch(() => ({ data: [] }));
      let allUnits = Array.isArray(unitsResponse.data)
        ? unitsResponse.data
        : unitsResponse.data.data || [];
      const unitPrices =
        typeof p.unit_prices === "string"
          ? JSON.parse(p.unit_prices)
          : p.unit_prices || {};

      let units = [];
      if (Object.keys(unitPrices).length > 0) {
        units = Object.entries(unitPrices).map(([unitId, price]) => {
          const unit = allUnits.find(
            (u) => u.unit_id == unitId || u.id == unitId,
          );
          return {
            unit_id: unitId,
            unit_name: unit?.unit_name || "Option",
            price: price,
          };
        });
      } else {
        units = [
          {
            unit_id: "default",
            unit_name: "Standard Pack",
            price: p.price,
          },
        ];
      }
      setAvailableUnits(units);
      
      // Select the unit that matches the product price from the list
      const matchingUnit = units.find(u => Number(u.price) === Number(p.price));
      setSelectedUnit(matchingUnit || units[0]);

      // Related Products
      const relatedRes = await axios
        .get(
          `${API_BASE_URL}/api/adminproducts/products/${productData.id}/related`,
        )
        .catch(() => null);
      if (relatedRes?.data?.products) {
        setRelatedProducts(
          relatedRes.data.products.map((p) => ({
            id: p.product_id || p.id,
            name: p.product_name || p.name,
            price: p.price,
            images: parseImages(p.product_images || p.images),
          })),
        );
      }

      fetchReviews(productData.id);
    } catch (err) {
      setError("Failed to fetch masterpiece");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async (productId) => {
    try {
      setReviewsLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/api/review/${productId}`,
      );
      if (response.data.success) {
        setReviews(response.data.reviews || []);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct(id);
  }, [id]);

  const basePrice = Number(selectedUnit?.price || product?.price || 0);
  const discountAmount = product?.discount > 0 ? (basePrice * product.discount) / 100 : 0;
  const priceAfterDiscount = basePrice - discountAmount;
  const taxAmount = product?.tax_rate > 0 ? (priceAfterDiscount * product.tax_rate) / 100 : 0;
  const discountedPrice = Math.floor(priceAfterDiscount + taxAmount);

  const handleAddToCart = async () => {
    if (!product) return;
    addToCart(
      {
        ...product,
        selectedUnit,
        price: discountedPrice,
        image: product.images[0],
      },
      quantity,
      selectedUnit,
    );
    toast.success(`${product.name} added to your selection`);
  };

  const handleBuyNow = async () => {
    if (!product) return;
    addToCart(
      {
        ...product,
        selectedUnit,
        price: discountedPrice,
        image: product.images[0],
      },
      quantity,
      selectedUnit,
    );
    navigate("/cart");
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#fffcf9] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="w-16 h-16 border-2 border-red-100 rounded-full animate-ping"></div>
          <Loader2 className="w-7 h-7 text-red-600 animate-spin absolute inset-0 m-auto" />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-400">
          Curating...
        </p>
      </div>
    );

  if (!product) return null;

  return (
    <div className="bg-[#fffcf9] min-h-screen pb-10">
      {showImageModal && (
        <ImageModal
          images={product.images}
          currentIndex={currentImageIndex}
          onClose={() => setShowImageModal(false)}
          onNext={() =>
            setCurrentImageIndex((idx) =>
              Math.min(idx + 1, product.images.length - 1),
            )
          }
          onPrev={() => setCurrentImageIndex((idx) => Math.max(0, idx - 1))}
          setIndex={setCurrentImageIndex}
          product={product}
        />
      )}

      <div className="container mx-auto px-4 lg:px-10 pt-6 lg:pt-10">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 group text-slate-400 hover:text-[#700201] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-widest pt-0.5">
            Back to Collection
          </span>
        </button>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Gallery Column */}
          <div className="lg:col-span-6 space-y-4 animate-in fade-in slide-in-from-left duration-700">
            <div
              className="group relative h-[400px] bg-white rounded-2xl overflow-hidden shadow-lg shadow-red-900/5 border border-red-50 cursor-zoom-in"
              onClick={() => {
                setCurrentImageIndex(selectedImageIndex);
                setShowImageModal(true);
              }}
            >
              <img
                src={
                  product.images && product.images[selectedImageIndex]
                    ? product.images[selectedImageIndex]
                    : "https://placehold.co/800x800/f8fafc/94a3b8?text=Product"
                }
                alt={product.name}
                className="w-full h-full object-contain p-6 lg:p-10 transition-transform duration-[1.5s] group-hover:scale-105"
              />
              <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md border border-red-50">
                <Maximize2 className="w-4.5 h-4.5 text-red-600" />
              </div>

              {/* Badges */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full shadow-md">
                  <Sparkles className="w-3 h-3" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">
                    Handmade
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-white/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/50 shadow-sm">
                  <Wind className="w-3 h-3 text-red-600" />
                  <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                    Fresh
                  </span>
                </div>
              </div>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all duration-300 p-1.5 bg-white ${
                      selectedImageIndex === idx
                        ? "border-[#700201] scale-95 shadow-lg"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="lg:col-span-6 space-y-5 animate-in fade-in slide-in-from-right duration-700">
            {/* Header */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-[#700201]/5 text-[#700201] px-2.5 py-1 rounded-full border border-[#700201]/10">
                  <Flame className="w-3 h-3" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">
                    Premium
                  </span>
                </div>
                <div className="h-3.5 w-px bg-slate-200"></div>
                <div className="flex items-center gap-1.5">
                  <StarRating rating={product.rating} />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                    {reviews.length} Insights
                  </span>
                </div>
              </div>
              <h1
                className="text-2xl lg:text-3xl font-bold tracking-tight leading-tight"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                {product.name}
              </h1>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-4">
                  <span
                    className="text-3xl lg:text-4xl font-bold text-[#700201]"
                    style={{ fontFamily: "'Times New Roman', Times, serif" }}
                  >
                    ₹{discountedPrice}
                  </span>
                  {product.discount > 0 && (
                    <div className="flex items-center gap-2">
                       <span className="text-lg text-slate-300 line-through font-light italic">
                         ₹{Math.floor(basePrice)}
                       </span>
                       <div className="bg-orange-500 text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-[0.2em] shadow-lg shadow-orange-500/20">
                         {product.discount}% OFF
                       </div>
                    </div>
                  )}
                </div>
                {product.discount > 0 && (
                  <div className="flex items-center gap-2 pl-1 animate-pulse opacity-70">
                     <Sparkles className="w-3 h-3 text-orange-400" />
                     <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest">
                       Exquisite Luxury Saving: ₹{((product.price * product.discount) / 100).toFixed(0)}
                     </span>
                  </div>
                )}
              </div>
              <p className="text-sm text-slate-500 leading-relaxed font-plus-jakarta italic font-medium">
                {product.category_name}
              </p>
            </div>

            {/* Variant Selector */}
            {availableUnits.length > 0 && (
              <div className="space-y-3">
                <h3
                  className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.3em] flex items-center gap-2"
                  style={{ fontFamily: "'Times New Roman', Times, serif" }}
                >
                  <Scale className="w-3.5 h-3.5 text-[#700201]" /> Select Size
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {availableUnits.map((u) => (
                    <button
                      key={u.unit_id}
                      onClick={() => setSelectedUnit(u)}
                      className={`px-4 py-3 rounded-xl border text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                        selectedUnit?.unit_id === u.unit_id
                          ? "bg-[#700201] border-[#700201] text-white shadow-lg"
                          : "border-slate-100 bg-white text-slate-600 hover:border-[#700201]/20"
                      }`}
                    >
                      {u.unit_name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Control */}
            <div className="space-y-3">
              <h3
                className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.3em]"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                Quantity
              </h3>
              <div className="flex items-center gap-6">
                <div className="flex items-center bg-white border border-slate-100 rounded-xl p-0.5 shadow-sm">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-[#700201] transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-[#700201] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">
                  Freshly Packed
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleAddToCart}
                className="group h-12 bg-[#700201] hover:bg-[#5a0201] text-white font-bold rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-[#700201]/15"
              >
                <ShoppingBag className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                <span className="text-[10px] uppercase tracking-[0.2em]">
                  Add to Cart
                </span>
              </button>
              <button
                onClick={handleBuyNow}
                className="group h-12 border-2 border-[#700201] text-[#700201] hover:bg-[#700201]/5 font-bold rounded-xl active:scale-95 transition-all duration-300 flex items-center justify-center gap-3"
              >
                <span className="text-[10px] uppercase tracking-[0.2em]">
                  Buy Now
                </span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={async () => {
                  if (isWishlisted) {
                    await removeFromWishlist(product.id);
                    setIsWishlisted(false);
                    toast.info("Removed from selection");
                  } else {
                    await addToWishlist({
                      ...product,
                      price: discountedPrice,
                      image: product.images[0],
                    });
                    setIsWishlisted(true);
                    toast.success("Saved to favorites");
                  }
                }}
                className={`h-12 border rounded-xl transition-all duration-300 flex items-center justify-center gap-3 ${
                  isWishlisted
                    ? "bg-[#700201]/5 border-[#700201]/10 text-[#700201]"
                    : "bg-white border-slate-100 text-slate-400 hover:text-[#700201]"
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? "fill-[#700201]" : ""}`}
                />
                <span className="text-[10px] uppercase tracking-widest">
                  {isWishlisted ? "In Choice" : "Wishlist"}
                </span>
              </button>
              <button
                onClick={() => {
                  window.navigator
                    .share({
                      title: product.name,
                      url: window.location.href,
                    })
                    .catch(() => {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success("Link copied!");
                    });
                }}
                className="h-12 border border-slate-100 bg-white text-slate-400 hover:text-slate-900 font-bold rounded-xl transition-all flex items-center justify-center gap-3"
              >
                <Share2 className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-widest">
                  Share
                </span>
              </button>
            </div>

            {/* Badges Info */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-50">
              {[
                { icon: Truck, label: "Fast Delivery" },
                { icon: ShieldCheck, label: "Purity Check" },
                { icon: Undo2, label: "Easy Returns" },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                    <item.icon className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Informative Tabs */}
        <div className="mt-12">
          <div className="flex gap-8 border-b border-slate-100 mb-6 overflow-x-auto no-scrollbar">
            {[
              { id: "description", label: "Curation", icon: Info },
              {
                id: "reviews",
                label: `The Journal (${reviews.length})`,
                icon: Star,
              },
              { id: "shipping", label: "Care & Delivery", icon: Truck },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-4 flex items-center gap-2 shrink-0 transition-all ${
                  activeTab === tab.id
                    ? "text-[#700201]"
                    : "text-slate-300 hover:text-slate-700"
                }`}
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                <tab.icon
                  className={`w-3.5 h-3.5 ${activeTab === tab.id ? "text-[#700201]" : ""}`}
                />
                <span className="text-[13px] font-bold uppercase tracking-[0.15em]">
                  {tab.label}
                </span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#700201] animate-in fade-in slide-in-from-left duration-300"></div>
                )}
              </button>
            ))}
          </div>

          <div className="min-h-[280px] animate-in fade-in duration-500">
            {activeTab === "description" && (
              <div className="grid lg:grid-cols-12 gap-8">
                <div className="lg:col-span-6 space-y-6">
                  <p className="text-lg lg:text-xl font-light text-slate-500 leading-relaxed italic">
                    "{product.description || "Our signature collection is a tribute to our baking heritage. Each batch is freshly prepared, ensuring peak quality and flavor."}"
                  </p>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="max-w-4xl">
                {reviewsLoading ? (
                  <div className="flex flex-col items-center justify-center py-16 space-y-4">
                    <Loader2 className="w-7 h-7 text-red-600 animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Loading Journal...
                    </span>
                  </div>
                ) : reviews.length > 0 ? (
                  <div className="grid gap-4">
                    {reviews.map((review) => (
                      <div
                        key={review.id}
                        className="group space-y-3 bg-white p-5 rounded-2xl border border-red-50/50 shadow-sm hover:shadow-lg transition-all duration-500"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              user={
                                review.fullname
                                  ? { name: review.fullname }
                                  : { name: "User" }
                              }
                              size="md"
                            />
                            <div className="space-y-1">
                              <h4 className="text-sm font-semibold text-slate-900 tracking-tight">
                                {review.fullname || "Anonymous Client"}
                              </h4>
                              <div className="flex items-center gap-3">
                                <StarRating rating={review.rating} />
                                <div className="h-3 w-px bg-slate-100"></div>
                                <span className="text-[9px] text-[#700201] font-bold uppercase tracking-widest">
                                  Verified
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="text-[9px] text-slate-300 font-bold uppercase tracking-widest pt-1">
                            {new Date(review.created_at).toLocaleDateString(
                              undefined,
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>
                        <p className="text-slate-500 font-light leading-relaxed text-sm max-w-3xl pl-1">
                          "{review.comment}"
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center bg-white rounded-2xl border border-slate-50 shadow-sm max-w-xl mx-auto space-y-4">
                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                      <Star className="w-7 h-7 text-red-200" />
                    </div>
                    <h3
                      className="text-xl font-bold text-slate-900"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      Be the First
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
                      Your experience matters.
                    </p>
                    <button className="px-6 py-2.5 bg-[#700201] text-white rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-[#5a0201] transition-all">
                      Add Insight
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="max-w-3xl space-y-6">
                <div className="bg-[#700201] rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
                  <div className="relative z-10 flex flex-col lg:flex-row gap-6 items-start lg:items-center">
                    <div className="w-16 h-16 rounded-2xl bg-white text-[#700201] flex items-center justify-center flex-shrink-0 shadow-lg">
                      <Truck className="w-8 h-8" />
                    </div>
                    <div className="space-y-2">
                      <h3
                        className="text-2xl lg:text-3xl font-bold tracking-tight leading-tight italic"
                        style={{ fontFamily: "'Times New Roman', Times, serif" }}
                      >
                        Preserved <span className="font-bold not-italic">Freshness</span>
                      </h3>
                      <p className="text-base font-light text-red-100 leading-relaxed max-w-xl">
                        Vacuum-sealed within hours of extraction to ensure peak potency.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-5 bg-white rounded-2xl border border-slate-50 space-y-4 shadow-sm">
                    <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-[0.4em] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-red-600" /> Delivery
                    </h4>
                    <ul className="space-y-3 text-sm text-slate-500 font-light">
                      <li className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[9px] font-bold text-slate-400 shrink-0">
                          DOM
                        </div>
                        <span>Domestic: 3-5 Business Days</span>
                      </li>
                      <li className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[9px] font-bold text-slate-400 shrink-0">
                          EXP
                        </div>
                        <span>Express: Next Day Dispatch</span>
                      </li>
                    </ul>
                  </div>
                  <div className="p-5 bg-orange-50/30 rounded-2xl border border-orange-100 flex flex-col justify-center gap-4">
                    <Undo2 className="w-9 h-9 text-orange-600" />
                    <h4
                      className="text-lg font-bold text-slate-900 tracking-tight"
                      style={{ fontFamily: "'Times New Roman', Times, serif" }}
                    >
                      Purity Guarantee
                    </h4>
                    <p className="text-sm text-slate-500 font-light leading-relaxed">
                      Return within 7 days for a full refund if the quality isn't peak.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-10 pt-8 border-t border-slate-100">
            <div className="flex items-end justify-between gap-4 mb-5">
              <h3
                className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight"
                style={{ fontFamily: "'Times New Roman', Times, serif" }}
              >
                Related <span className="font-bold">Products</span>
              </h3>
              <button
                onClick={() => navigate("/products")}
                className="group flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] hover:text-[#700201] transition-all"
              >
                Discover Collection
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-500 border border-slate-100"
                >
                  <div
                    className="relative aspect-square overflow-hidden bg-slate-50 cursor-pointer"
                    onClick={() => {
                      navigate(`/product-view/${p.id}`);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-2 left-2 bg-[#700201] text-white text-[8px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                      Premium
                    </div>
                  </div>

                  <div className="p-3 flex-grow flex flex-col space-y-2.5">
                    <div
                      className="cursor-pointer group-hover:text-[#700201] transition-colors"
                      onClick={() => {
                        navigate(`/product-view/${p.id}`);
                        window.scrollTo(0, 0);
                      }}
                    >
                      <h4
                        className="text-sm font-bold text-slate-900 truncate"
                        style={{ fontFamily: "'Times New Roman', Times, serif" }}
                      >
                        {p.name}
                      </h4>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Authentic Blend
                      </p>
                    </div>

                    <div className="mt-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(
                            { ...p, price: p.price, image: p.images[0] },
                            1,
                          );
                          toast.success(`${p.name} added to cart`);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 bg-[#700201] text-white py-2 rounded-xl text-[9px] font-bold uppercase tracking-widest hover:bg-[#5a0201] transition-all active:scale-[0.98]"
                      >
                        <ShoppingBag size={11} strokeWidth={2.5} />
                        Add to Selection
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubCategoriesDetail;