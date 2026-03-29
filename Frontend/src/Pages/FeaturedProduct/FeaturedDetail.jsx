import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  Star, Heart, ChevronLeft, ChevronRight, Truck, ArrowLeft, User, 
  ShoppingBag, Share2, Sparkles, Clock, Info, ShieldCheck, Maximize2 
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../../Context/CartContext";
import { useWishlist } from "../../Context/wishlistContext";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const FeaturedDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, removeFromWishlist } = useWishlist();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState("Description");
  const [pincode, setPincode] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isProductInWishlist, setIsProductInWishlist] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/adminproducts/products/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch product");

        const productWithUrls = {
          ...data,
          product_images: getImageUrls(data.product_images),
        };

        setProduct(productWithUrls);
        setIsProductInWishlist(isInWishlist(data.product_id));
        fetchRelatedProducts(data.category_name || data.category);
        fetchReviews(id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, isInWishlist]);

  const fetchRelatedProducts = async (category) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/adminproducts/Products?category=${category}&limit=4`);
      const data = await res.json();
      if (res.ok) {
        const related = (data.products || data)
          .filter(p => p.product_id !== id)
          .map(p => ({ ...p, product_images: getImageUrls(p.product_images) }));
        setRelatedProducts(related.slice(0, 4));
      }
    } catch (err) {}
  };

  const getImageUrls = (images) => {
    if (!images || images.length === 0) return ["https://placehold.co/800x800/FAF9F6/94a3b8?text=Premium+Creation"];
    return images.map((img) => img.startsWith("http") ? img : `${API_BASE_URL}/uploads/products/${img}`);
  };

  const fetchReviews = async (productId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/review/${productId}`);
      if (res.data.success) setReviews(res.data.reviews || []);
    } catch (err) {}
  };

  const handleAddToCart = () => {
    addToCart({ id: product.product_id, name: product.product_name, price: product.price, image: product.product_images[0] }, quantity);
    toast.success(`${product.product_name} added to your selection`);
  };

  const handleBuyNow = () => {
    addToCart({ id: product.product_id, name: product.product_name, price: product.price, image: product.product_images[0] }, quantity);
    navigate("/cart");
  };

  const handleWishlist = async () => {
    const item = { id: product.product_id, name: product.product_name, price: product.price, image: product.product_images[0] };
    if (isProductInWishlist) {
      await removeFromWishlist(product.product_id);
      setIsProductInWishlist(false);
      toast.info("Removed from Hearts");
    } else {
      const success = await addToWishlist(item);
      if (success) setIsProductInWishlist(true);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
       <div className="w-16 h-16 border-t-2 border-rose-600 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-24">
        
        {/* Navigation Breadcrumb */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.4em] text-slate-300 hover:text-rose-600 transition-colors mb-12">
          <ArrowLeft className="w-4 h-4" /> Collection Retreat
        </button>

        <div className="grid lg:grid-cols-12 gap-16 md:gap-24">
          
          {/* Visual Showcase */}
          <div className="lg:col-span-7 space-y-8">
            <div className="group relative aspect-[1/1] bg-white rounded-[3.5rem] overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-50">
               <img src={product.product_images[activeImage]} alt="" className="w-full h-full object-contain p-12 transition-transform duration-[2s] group-hover:scale-110" />
               <div className="absolute bottom-10 left-10 flex items-center gap-3 bg-white/90 backdrop-blur-md px-6 py-3 rounded-full border border-slate-100 shadow-sm">
                  <Sparkles className="w-4 h-4 text-rose-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#1B1E2B]">Pinnacle Masterpiece</span>
               </div>
            </div>

            {product.product_images.length > 1 && (
              <div className="flex gap-4 px-2 overflow-x-auto no-scrollbar">
                {product.product_images.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveImage(idx)} className={`w-28 h-28 rounded-3xl overflow-hidden border-2 transition-all duration-500 flex-shrink-0 ${activeImage === idx ? 'border-rose-600 scale-90 shadow-xl' : 'border-transparent opacity-40 hover:opacity-100'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Curation Details */}
          <div className="lg:col-span-5 space-y-12">
            <div className="space-y-6">
               <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-rose-600 uppercase tracking-[0.4em]">{product.category_name || 'Signature'}</span>
                  <div className="h-4 w-px bg-slate-200"></div>
                  <div className="flex items-center gap-2">
                    <Star className="w-3 h-3 text-rose-500 fill-current" />
                    <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Aclaimed Craft</span>
                  </div>
               </div>
               <h1 className="text-5xl md:text-7xl font-extralight text-slate-900 tracking-tighter leading-[0.8] italic">
                  {product.product_name}
               </h1>
               <div className="flex items-baseline gap-4 pt-4">
                  <span className="text-5xl font-normal text-slate-900 tracking-tighter">₹{product.price}</span>
                  <span className="text-xs text-slate-300 font-bold uppercase tracking-widest">Bakehouse Direct</span>
               </div>
            </div>

            <div className="space-y-10">
               <div className="space-y-4">
                  <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">Quantity Selection</h3>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center bg-white border border-slate-100 rounded-2xl p-1 shadow-sm">
                      <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="w-12 h-12 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-colors">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-slate-900">{quantity}</span>
                      <button onClick={() => setQuantity(q => q+1)} className="w-12 h-12 flex items-center justify-center text-slate-300 hover:text-rose-600 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button onClick={handleAddToCart} className="h-16 bg-[#1B1E2B] text-white rounded-2xl flex items-center justify-center gap-4 hover:bg-rose-600 transition-all duration-500 font-bold shadow-2xl shadow-slate-900/10">
                    <ShoppingBag className="w-4 h-4" />
                    <span className="text-[10px] uppercase tracking-widest">Add to Selection</span>
                  </button>
                  <button onClick={handleBuyNow} className="h-16 bg-rose-600 text-white rounded-2xl flex items-center justify-center gap-4 hover:bg-[#1B1E2B] transition-all duration-500 font-bold shadow-2xl shadow-rose-600/20">
                    <span className="text-[10px] uppercase tracking-widest text-center">Acquire Instantly</span>
                  </button>
                  <button onClick={handleWishlist} className={`h-16 border rounded-2xl flex items-center justify-center gap-4 transition-all duration-500 font-bold ${isProductInWishlist ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-white border-slate-100 text-slate-400 hover:border-rose-300 hover:text-rose-600'}`}>
                    <Heart className={`w-4 h-4 ${isProductInWishlist ? 'fill-rose-500' : ''}`} />
                    <span className="text-[10px] uppercase tracking-widest">{isProductInWishlist ? 'In Hearts' : 'Save Treasure'}</span>
                  </button>
                  <button className="h-16 border border-slate-100 bg-white text-slate-400 rounded-2xl flex items-center justify-center gap-4 hover:text-slate-900 transition-all">
                    <Share2 className="w-4 h-4" />
                    <span className="text-[10px] uppercase tracking-widest text-center">Share Craft</span>
                  </button>
               </div>

               {/* Care Note */}
               <div className="p-8 bg-white rounded-[3rem] border border-slate-100 flex items-center gap-6 shadow-xl shadow-slate-200/20 italic">
                  <Clock className="w-10 h-10 text-rose-100 flex-shrink-0" />
                  <p className="text-sm font-light text-slate-500 leading-relaxed">
                    This masterpiece requires a 4-hour preparation ritual. Please ensure your delivery window aligns with your event.
                  </p>
               </div>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="mt-32">
           <div className="flex gap-12 border-b border-slate-100 mb-12 overflow-x-auto no-scrollbar">
              {['Description', 'The Journal', 'Shipping Care'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`relative pb-6 text-[10px] font-black uppercase tracking-[0.3em] transition-all ${activeTab === tab ? 'text-slate-900' : 'text-slate-300 hover:text-rose-600'}`}>
                  {tab}
                  {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-[3px] bg-rose-600 animate-in fade-in duration-500"></div>}
                </button>
              ))}
           </div>
           
           <div className="min-h-[200px] max-w-4xl space-y-8 animate-in fade-in duration-700">
              {activeTab === 'Description' && (
                <p className="text-2xl font-extralight text-slate-500 italic leading-relaxed">
                  "{product.description || "Our signature masterpiece, crafted with heritage grains and slow-churned butter for a texture that resides between a cloud and a dream."}"
                </p>
              )}
              {activeTab === 'The Journal' && (
                <div className="space-y-4">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Voices of the Enthusiasts</p>
                   {reviews.length > 0 ? (
                      reviews.map((r, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-50 italic text-slate-600">
                           "{r.comment}"
                        </div>
                      ))
                   ) : (
                      <p className="text-sm font-light text-slate-400">No entries in the journal yet.</p>
                   )}
                </div>
              )}
           </div>
        </div>

        {/* Related Selection */}
        {relatedProducts.length > 0 && (
          <div className="mt-40 pt-24 border-t border-slate-100 space-y-16">
             <div className="space-y-4">
                <div className="flex items-center gap-3">
                   <div className="w-12 h-[1px] bg-rose-600"></div>
                   <span className="text-rose-600 text-[10px] font-bold uppercase tracking-[0.4em]">Accompanying</span>
                </div>
                <h3 className="text-4xl md:text-5xl font-extralight text-slate-900 tracking-tighter italic">Pairing <span className="font-normal not-italic">Suggestions</span></h3>
             </div>
             <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
               {relatedProducts.map((p) => (
                 <div key={p.product_id} onClick={() => { navigate(`/featured-detail/${p.product_id}`); window.scrollTo(0,0); }} className="group cursor-pointer space-y-6">
                    <div className="aspect-square bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl group-hover:shadow-rose-600/5 transition-all duration-700">
                       <img src={p.product_images[0]} alt="" className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110" />
                    </div>
                    <div>
                       <h4 className="text-lg font-normal text-slate-900 group-hover:text-rose-600 transition-colors tracking-tight">{p.product_name}</h4>
                       <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-1">₹{p.price}</p>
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

export default FeaturedDetail;
