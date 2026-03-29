import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Heart,
  Star,
  Share2,
  Truck,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  X,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  Undo2,
  Info,
  Clock,
  Sparkles,
  ShieldCheck,
  Flame,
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
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < Math.floor(rating) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
          />
        ))}
      </div>
      <span className="text-sm font-bold text-slate-700">{Number(rating).toFixed(1)}</span>
    </div>
  );
};

// 👤 User Avatar Component
const UserAvatar = ({ user, size = "md" }) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-[8px]",
    md: "w-10 h-10 text-[10px]",
    lg: "w-14 h-14 text-xs",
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

// 🖼️ Mobile-Friendly Image Modal Component
const ImageModal = ({ images, currentIndex, onClose, onNext, onPrev, setIndex, product }) => {
  if (!images || images.length === 0) return null;

  return (
    <div className="fixed inset-0 bg-white/98 backdrop-blur-2xl z-[1000] flex flex-col animate-in fade-in duration-300">
      {/* Modal Header */}
      <div className="flex items-center justify-between px-4 py-3 sm:p-6 border-b border-slate-100">
        <div className="flex flex-col min-w-0">
          <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight truncate">{product?.name}</h2>
          <p className="text-[9px] sm:text-xs font-semibold text-slate-400 uppercase tracking-widest">Master Gallery</p>
        </div>
        <button
          onClick={onClose}
          className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-full flex items-center justify-center transition-all active:scale-95 group shrink-0 ml-3"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow relative flex items-center justify-center p-2 sm:p-4 lg:p-12 overflow-hidden">
        <button
          onClick={onPrev}
          className="absolute left-2 sm:left-4 lg:left-8 w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-white shadow-xl sm:shadow-2xl rounded-full flex items-center justify-center border border-slate-100 disabled:opacity-20 transition-all z-10"
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8" />
        </button>

        <div className="w-full h-full flex items-center justify-center px-10 sm:px-14 lg:px-0">
          <img
            src={images[currentIndex]}
            alt=""
            className="max-w-full max-h-full object-contain rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl transition-all duration-500 animate-in zoom-in-95"
          />
        </div>

        <button
          onClick={onNext}
          className="absolute right-2 sm:right-4 lg:right-8 w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-white shadow-xl sm:shadow-2xl rounded-full flex items-center justify-center border border-slate-100 disabled:opacity-20 transition-all z-10"
          disabled={currentIndex === images.length - 1}
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8" />
        </button>
      </div>

      {/* Thumbnails Footer */}
      <div className="px-4 py-4 sm:p-8 border-t border-slate-100 flex justify-center bg-white/50 backdrop-blur-md">
        <div className="flex gap-2.5 sm:gap-4 overflow-x-auto pb-1 sm:pb-2 no-scrollbar">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setIndex(idx)}
              className={`w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden border-3 sm:border-4 transition-all shrink-0 ${currentIndex === idx ? "border-slate-900 scale-110 shadow-xl" : "border-transparent opacity-40 hover:opacity-100"
                }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const ProductDetail = () => {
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
  const [pincode, setPincode] = useState("");
  const [deliveryData, setDeliveryData] = useState(null);
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [pincodeError, setPincodeError] = useState("");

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
        unit_prices: p.unit_prices,
        images: parseImages(p.product_images || p.images),
        description: p.description,
        rating: p.rating || 5,
        category_name: p.category_name || "Premium Collection",
        discount: p.discount || 0,
        tax_rate: p.tax_rate || 0,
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
          // {
          //   unit_id: "default",
          //   unit_name: "Standard Pack",
          //   price: p.price,
          // },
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
      setError("Failed to fetch product");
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

  const handleCheckPincode = async (e) => {
    if (e) e.preventDefault();
    if (!pincode || pincode.length < 6) {
      setPincodeError("Please enter a valid 6-digit pincode");
      setDeliveryData(null);
      return;
    }

    try {
      setCheckingPincode(true);
      setPincodeError("");
      const response = await axios.get(`${API_BASE_URL}/api/pincode/check-delivery/${pincode}`);

      if (response.data.success && response.data.available) {
        setDeliveryData(response.data.data);
        setPincodeError("");
      } else {
        setDeliveryData(null);
        setPincodeError(response.data.message || "Delivery not available for this pincode");
      }
    } catch (error) {
      console.error("Error checking pincode:", error);
      setPincodeError("Failed to check pincode. Please try again.");
      setDeliveryData(null);
    } finally {
      setCheckingPincode(false);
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
    toast.success(`${product.name} added to cart`);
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
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <Loader2 className="w-12 h-12 text-slate-900 animate-spin" />
          <div className="absolute inset-0 blur-xl bg-slate-400/20 animate-pulse" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
          Preparing Masterpiece...
        </p>
      </div>
    );

  if (!product) return null;

  return (
    <div className="bg-slate-50/30 min-h-screen pb-20 font-plus-jakarta">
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

      {/* Breadcrumb - Clean & Modern */}
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-6">
        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-[13px] text-slate-500 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button onClick={() => navigate("/")} className="hover:text-slate-900 transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <button onClick={() => navigate("/categories")} className="hover:text-slate-900 transition-colors uppercase tracking-wider font-semibold text-[10px] sm:text-[11px]">Cakes</button>
          <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-300 shrink-0" />
          <span className="text-slate-900 font-semibold uppercase tracking-wider text-[10px] sm:text-[11px] truncate max-w-[140px] sm:max-w-none">{product.category_name}</span>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Grid: Clean 2-Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start">

          {/* Gallery - Sticky Left */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-3 sm:space-y-4 lg:space-y-6">
            <div className="flex flex-col-reverse lg:flex-row gap-3 sm:gap-4 lg:gap-6">
              {/* Horizontal Thumbnails (mobile) / Vertical (desktop) */}
              {product.images.length > 1 && (
                <div className="flex lg:flex-col gap-2 sm:gap-3 overflow-x-auto lg:overflow-y-auto lg:max-h-[500px] no-scrollbar shrink-0 px-0.5 py-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onMouseEnter={() => setSelectedImageIndex(idx)}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-14 h-14 sm:w-18 sm:h-18 md:w-20 md:h-20 rounded-xl lg:rounded-2xl border-2 transition-all duration-300 shrink-0 p-0.5 sm:p-1 bg-white overflow-hidden shadow-sm ${selectedImageIndex === idx
                          ? "border-slate-900 ring-2 sm:ring-3 lg:ring-4 ring-slate-100"
                          : "border-transparent hover:border-slate-200"
                        }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover rounded-lg lg:rounded-xl" />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Visual */}
              <div
                className="relative flex-grow bg-white rounded-2xl lg:rounded-3xl overflow-hidden group cursor-zoom-in aspect-square flex items-center justify-center shadow-lg sm:shadow-xl shadow-slate-200/50 border border-slate-100"
                onClick={() => {
                  setCurrentImageIndex(selectedImageIndex);
                  setShowImageModal(true);
                }}
              >
                <img
                  src={product.images[selectedImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                />

                <button
                  onClickCapture={(e) => {
                    e.stopPropagation();
                    isWishlisted ? removeFromWishlist(product.id) : addToWishlist({ ...product, price: discountedPrice, image: product.images[0] });
                    setIsWishlisted(!isWishlisted);
                  }}
                  className={`absolute top-3 right-3 sm:top-4 sm:right-4 lg:top-6 lg:right-6 w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center shadow-lg backdrop-blur-md transition-all z-10 ${isWishlisted ? "bg-white text-rose-500 scale-110" : "bg-white/80 text-slate-400 hover:text-rose-500 hover:bg-white"
                    }`}
                >
                  <Heart className={`w-4 h-4 lg:w-5 lg:h-5 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Product Details - Right */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-8 lg:space-y-10 animate-in slide-in-from-bottom sm:slide-in-from-right duration-700">
            <div className="space-y-2.5 sm:space-y-3 lg:space-y-4">
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-slate-900 text-white text-[8px] sm:text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] rounded-full">New Arrival</span>
                <div className="h-3.5 sm:h-4 w-px bg-slate-200" />
                <span className="text-slate-400 text-[9px] sm:text-[10px] lg:text-xs font-semibold uppercase tracking-widest">{product.category_name}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.2] sm:leading-[1.15] lg:leading-[1.1]">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                <StarRating rating={product.rating} />
                <div className="h-4 w-px bg-slate-200" />
                <span className="text-slate-500 font-medium text-xs sm:text-sm">
                  {reviews.length} Reviews
                </span>
              </div>
            </div>

            <div className="space-y-1 lg:space-y-2">
              <div className="flex items-baseline gap-2 sm:gap-3 lg:gap-4 flex-wrap">
                <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900">₹{discountedPrice}</span>
                {product.discount > 0 && (
                  <>
                    <span className="text-slate-400 line-through text-sm sm:text-base md:text-lg">₹{Math.floor(basePrice)}</span>
                    <span className="bg-rose-50 text-rose-600 px-2 sm:px-2.5 py-0.5 lg:py-1 rounded-full text-[9px] sm:text-[10px] lg:text-xs font-bold uppercase tracking-wider">Save {product.discount}%</span>
                  </>
                )}
              </div>
              <p className="text-slate-400 text-[11px] sm:text-xs md:text-sm font-medium">Inclusive of all taxes & delivery fees</p>
            </div>

            {/* Selection Area */}
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 p-4 sm:p-6 lg:p-8 bg-white rounded-2xl sm:rounded-3xl lg:rounded-[2.5rem] shadow-sm border border-slate-100">
              {/* Variants */}
              {availableUnits.length > 0 && (
                <div className="space-y-2.5 sm:space-y-3 lg:space-y-4">
                  {/* <div className="flex justify-between items-center">
                    <label className="text-[9px] sm:text-[10px] lg:text-[11px] font-black text-slate-400 uppercase tracking-widest">Select Variant</label>
                    <button className="text-[8px] sm:text-[9px] lg:text-[10px] font-bold text-blue-600 hover:text-blue-700 underline transition-colors">Size Guide</button>
                  </div> */}
                  <div className="flex flex-wrap gap-2 lg:gap-2.5">
                    {availableUnits.map((u) => (
                      <button
                        key={u.unit_id}
                        onClick={() => setSelectedUnit(u)}
                        className={`px-3.5 sm:px-5 md:px-6 py-2 sm:py-2.5 lg:py-3 rounded-xl lg:rounded-2xl text-[11px] sm:text-xs md:text-sm font-bold transition-all duration-300 border-2 ${selectedUnit?.unit_id === u.unit_id
                            ? "border-slate-900 bg-slate-900 text-white shadow-lg scale-105"
                            : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-white"
                          }`}
                      >
                        {u.unit_name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Delivery Check */}
              <div className="space-y-2.5 sm:space-y-3 lg:space-y-4">
                <label className="text-[9px] sm:text-[10px] lg:text-[11px] font-black text-slate-400 uppercase tracking-widest">Check Delivery</label>
                <form
                  onSubmit={handleCheckPincode}
                  className="relative flex items-center"
                >
                  <input
                    type="text"
                    maxLength="6"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter 6-digit Pincode"
                    className="w-full bg-slate-50 border-none rounded-xl lg:rounded-2xl px-4 sm:px-5 lg:px-6 py-3 sm:py-3.5 lg:py-4 text-xs sm:text-sm font-bold outline-none focus:ring-2 ring-slate-200 transition-all placeholder:text-slate-300"
                  />
                  <button
                    type="submit"
                    disabled={checkingPincode}
                    className="absolute right-1.5 sm:right-2 px-3 sm:px-4 lg:px-6 py-1.5 sm:py-2 lg:py-2.5 bg-white text-slate-900 text-[9px] sm:text-[10px] font-black uppercase tracking-widest rounded-lg lg:rounded-xl shadow-md hover:bg-slate-50 transition-all disabled:opacity-50"
                  >
                    {checkingPincode ? "..." : "Verify"}
                  </button>
                </form>
                {pincodeError && <p className="text-[10px] sm:text-xs text-rose-500 font-bold ml-1 sm:ml-2">{pincodeError}</p>}
                {deliveryData && (
                  <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50/50 p-3 lg:p-4 rounded-xl lg:rounded-2xl animate-in fade-in slide-in-from-top-2">
                    <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" />
                    <span className="text-[10px] sm:text-[11px] md:text-sm font-bold">Guaranteed delivery to {deliveryData.city} in {deliveryData.estimated_days} days</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4 pt-2">
                <button
                  onClick={handleBuyNow}
                  className="h-12 sm:h-14 lg:h-16 bg-slate-900 text-white font-black rounded-xl lg:rounded-2xl transition-all hover:bg-black flex items-center justify-center gap-2.5 sm:gap-3 active:scale-95 shadow-xl shadow-slate-900/20 group order-first"
                >
                  <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 transition-transform group-hover:scale-125" />
                  <span className="uppercase text-[11px] sm:text-[12px] lg:text-[13px] tracking-widest">Checkout Now</span>
                </button>
                <button
                  onClick={handleAddToCart}
                  className="h-12 sm:h-14 lg:h-16 border-2 border-slate-900 text-slate-900 font-black rounded-xl lg:rounded-2xl transition-all hover:bg-slate-50 flex items-center justify-center gap-2.5 sm:gap-3 active:scale-95 group"
                >
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-y-1" />
                  <span className="uppercase text-[11px] sm:text-[12px] lg:text-[13px] tracking-widest">Add to Cart</span>
                </button>
              </div>
            </div>


          </div>
        </div>

        {/* Knowledge Tabs */}
        <div className="mt-8 sm:mt-12 lg:mt-20">
          <div className="flex gap-4 sm:gap-6 lg:gap-10 border-b border-slate-100 mb-6 sm:mb-8 lg:mb-10 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            {[
              { id: "description", label: "Product Story", icon: Info },
              { id: "reviews", label: `Reviews (${reviews.length})`, icon: Star },
              { id: "shipping", label: "Care & Delivery", icon: Truck },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 sm:pb-4 flex items-center gap-1.5 sm:gap-2 transition-all whitespace-nowrap ${activeTab === tab.id ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                  }`}
              >
                <tab.icon className={`w-3.5 h-3.5 lg:w-4 lg:h-4 ${activeTab === tab.id ? "text-slate-900" : "text-slate-300"}`} />
                <span className="text-[11px] sm:text-[12px] lg:text-[14px] font-bold uppercase tracking-widest">{tab.label}</span>
                {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-[2px] sm:h-[3px] bg-slate-900 rounded-full animate-in fade-in duration-300"></div>}
              </button>
            ))}
          </div>

          <div className="min-h-[200px] sm:min-h-[250px] lg:min-h-[300px] animate-in fade-in slide-in-from-bottom-4 duration-700">
            {activeTab === "description" && (
              <div className="max-w-4xl space-y-5 sm:space-y-6 lg:space-y-8">
                <div className="space-y-3 sm:space-y-4 lg:space-y-6">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 tracking-tight">Handcrafted Excellence</h3>
                  <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed font-medium italic border-l-3 sm:border-l-4 border-slate-100 pl-4 sm:pl-6 lg:pl-8">
                    {product.description || "Indulge in our masterfully curated selection of cakes, where traditional baking meets modern artistry. Every creation is a testament to quality, using only the finest ingredients to ensure a rich, unforgettable taste experience."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                  <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 rounded-xl sm:rounded-2xl lg:rounded-[2.5rem] space-y-3 sm:space-y-4">
                    <h4 className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-slate-400">Key Highlights</h4>
                    <ul className="space-y-2 sm:space-y-2.5 lg:space-y-3">
                      {["No Preservatives", "100% Eggless Options", "Hand-Decorated", "Premium Ingredients"].map((h, i) => (
                        <li key={i} className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs lg:text-sm font-bold text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="max-w-4xl space-y-3 sm:space-y-4 lg:space-y-6">
                {reviewsLoading ? (
                  <div className="py-12 sm:py-16 lg:py-20 flex flex-col items-center gap-3 sm:gap-4">
                    <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 text-slate-900 animate-spin" />
                    <span className="text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-slate-300">Authenticating Reviews...</span>
                  </div>
                ) : reviews.length > 0 ? (
                  reviews.map((r, idx) => (
                    <div key={idx} className="bg-white p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4 mb-3 sm:mb-4 lg:mb-6">
                        <div className="flex items-center gap-3 sm:gap-4">
                          <UserAvatar user={{ fullname: r.fullname }} size="md" />
                          <div>
                            <h4 className="text-[13px] sm:text-[14px] lg:text-[15px] font-bold text-slate-900 tracking-tight">{r.fullname || "Anonymous Customer"}</h4>
                            <div className="flex items-center gap-2 sm:gap-3 pt-0.5 flex-wrap">
                              <StarRating rating={r.rating} />
                              <span className="text-[7px] sm:text-[8px] lg:text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-1.5 sm:px-2 py-0.5 rounded-full">Verified Purchase</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[8px] sm:text-[9px] lg:text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          {new Date(r.created_at || Date.now()).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[13px] sm:text-sm lg:text-[15px] font-medium leading-relaxed italic border-l-2 border-slate-50 pl-3 sm:pl-4">"{r.comment}"</p>
                    </div>
                  ))
                ) : (
                  <div className="py-12 sm:py-16 lg:py-24 text-center bg-white rounded-2xl lg:rounded-[3rem] border border-slate-100 border-dashed max-w-lg mx-auto space-y-3 sm:space-y-4 lg:space-y-6 shadow-sm px-5 sm:px-6">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto transition-transform hover:scale-110 duration-700">
                      <Star className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-slate-200 fill-slate-100" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 mb-1.5 sm:mb-2">Voice Your Experience</h3>
                      <p className="text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] sm:tracking-[0.2em]">Your feedback defines our culinary heritage.</p>
                    </div>
                    <button className="px-6 sm:px-8 lg:px-10 py-3 sm:py-3.5 lg:py-4 bg-slate-900 text-white rounded-xl lg:rounded-2xl text-[9px] lg:text-[10px] font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] shadow-2xl shadow-slate-900/40 active:scale-95 transition-all hover:bg-black">Write a Review</button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="max-w-4xl space-y-4 sm:space-y-6">
                <div className="bg-slate-900 rounded-2xl sm:rounded-3xl lg:rounded-[3rem] p-5 sm:p-8 lg:p-12 text-white relative overflow-hidden shadow-xl sm:shadow-2xl">
                  <div className="absolute top-0 right-0 w-40 sm:w-64 lg:w-96 h-40 sm:h-64 lg:h-96 bg-white/5 rounded-full blur-[60px] sm:blur-[80px] lg:blur-[100px] -mr-20 sm:-mr-32 lg:-mr-40 -mt-20 sm:-mt-32 lg:-mt-40 animate-pulse" />
                  <div className="relative z-10 space-y-4 sm:space-y-6 lg:space-y-8">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-inner">
                      <Truck className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-white" />
                    </div>
                    <div className="space-y-2.5 sm:space-y-3 lg:space-y-4">
                      <h3 className="text-xl sm:text-2xl lg:text-4xl font-light italic">Precision <span className="font-bold not-italic">Delivery</span></h3>
                      <p className="text-[13px] sm:text-sm lg:text-lg text-slate-300 font-light leading-relaxed max-w-xl">
                        White-glove handling at every touchpoint. Every order is temperature-controlled to ensure the handcrafted profile remains intact from our kitchen to your doorstep.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                  {[
                    { icon: Clock, title: "Lead Times", sub: "Standard 24-48h bake cycle." },
                    { icon: Undo2, title: "Satisfaction", sub: "100% quality guarantee on every creation." },
                    { icon: ShieldCheck, title: "Packaging", sub: "Eco-friendly, secure containers." }
                  ].map((card, i) => (
                    <div key={i} className="p-4 sm:p-6 lg:p-8 bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-100 space-y-2.5 sm:space-y-3 lg:space-y-4 shadow-sm hover:shadow-lg transition-all duration-500">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-slate-50 flex items-center justify-center">
                        <card.icon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-900" />
                      </div>
                      <h4 className="text-[9px] sm:text-[10px] lg:text-[11px] font-black text-slate-900 uppercase tracking-widest">{card.title}</h4>
                      <p className="text-[11px] sm:text-[12px] lg:text-[13px] text-slate-500 leading-relaxed font-medium italic">"{card.sub}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Creations */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 sm:mt-20 lg:mt-32 pt-10 sm:pt-16 lg:pt-20 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10 lg:mb-12">
              <div>
                <h3 className="text-xl sm:text-2xl lg:text-4xl font-bold text-slate-900 tracking-tight">
                  You might also love
                </h3>
                <p className="text-slate-400 text-[11px] sm:text-xs lg:text-sm font-medium mt-1 lg:mt-2">Curated selections matching your palate</p>
              </div>
              <button onClick={() => navigate("/products")} className="group flex items-center gap-2 sm:gap-3 text-[9px] lg:text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] hover:text-slate-900 transition-all">
                Browse All
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
              {relatedProducts.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="group flex flex-col cursor-pointer"
                  onClick={() => navigate(`/product-view/${p.id}`)}
                >
                  <div className="relative aspect-square overflow-hidden bg-white rounded-xl sm:rounded-2xl lg:rounded-[2.5rem] mb-2.5 sm:mb-4 lg:mb-6 shadow-sm group-hover:shadow-xl transition-all duration-700 border border-slate-50">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
                    <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 lg:bottom-6 lg:left-6 bg-white/90 backdrop-blur-md text-slate-900 text-[8px] sm:text-[9px] lg:text-[10px] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full font-black uppercase tracking-widest opacity-100 sm:opacity-0 sm:translate-y-4 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-700">
                      View Detail
                    </div>
                  </div>

                  <div className="space-y-0.5 sm:space-y-1 px-0.5 sm:px-2">
                    <h4 className="text-[12px] sm:text-[14px] lg:text-[15px] font-bold text-slate-900 truncate tracking-tight">{p.name}</h4>
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-bold text-slate-900">₹{p.price}</span>
                      <span className="text-[8px] sm:text-[9px] lg:text-[10px] font-black text-slate-300 uppercase tracking-widest hidden sm:inline">Bakery Fresh</span>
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

const ArrowRight = ({ size, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export default ProductDetail;