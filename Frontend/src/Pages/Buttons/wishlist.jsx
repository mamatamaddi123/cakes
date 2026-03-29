import { API_BASE_URL } from "../../config";
import React, { useEffect } from 'react';
import { Heart, Trash2, ShoppingBag, ArrowLeft, Package, Sparkles } from 'lucide-react';
import { useWishlist } from '../../Context/wishlistContext';
import { useCart } from '../../Context/CartContext';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const Wishlist = () => {
  const { wishlist = [], removeFromWishlist, fetchWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlist();
  }, []);

  const resolveImageUrl = (raw) => {
    if (!raw) return "https://placehold.co/400x400/f8fafc/94a3b8?text=Product";
    let first = raw;
    if (Array.isArray(raw)) {
      first = raw[0];
    } else if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed) && parsed.length > 0) {
            first = parsed[0];
          } else if (parsed && parsed.image) {
            first = parsed.image;
          }
        } catch (_) {
          first = raw;
        }
      }
    }
    if (!first) return "https://placehold.co/400x400/f8fafc/94a3b8?text=Product";
    if (typeof first === 'string' && !first.startsWith('http')) {
      return `${API_BASE_URL}/uploads/products/${first}`;
    }
    return first;
  };

  const handleAddToCart = (item) => {
    const id = item.product_id || item.id;
    const name = item.product_name || item.name;
    const image = resolveImageUrl(item.image || item.product_images || item.images);
    addToCart({
      id,
      name,
      price: item.price,
      image,
      quantity: 1,
      stock: 10,
    });
    toast.success(`${name} added to cart`);
  };

  const handleRemoveFromWishlist = async (item) => {
    const id = item.product_id || item.id;
    const name = item.product_name || item.name;
    await removeFromWishlist(id);
    await fetchWishlist();
    toast.info(`${name} removed from wishlist`);
  };

  const totalValue = wishlist.reduce((sum, item) => {
    const numericPrice = typeof item.price === 'number' ? item.price : parseFloat(item.price) || 0;
    return sum + numericPrice;
  }, 0);

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-10 space-y-8 animate-in fade-in slide-in-from-bottom duration-700">
           <button onClick={() => navigate(-1)} className="group flex items-center text-slate-400 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Back to Gallery</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-slate-900">
                My Wishlist
              </h1>
              <p className="text-slate-500 text-sm">
                Your curated selection of favorites. {wishlist.length} item{wishlist.length !== 1 ? 's' : ''} saved.
              </p>
            </div>
            
            <div className="bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center md:items-end">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Valuation</span>
               <span className="text-2xl font-bold text-slate-900">₹{totalValue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* List Content */}
        {wishlist.length === 0 ? (
          <div className="py-16 px-4 text-center bg-white rounded-2xl shadow-sm border border-slate-200 space-y-6 animate-in fade-in zoom-in duration-1000">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <Heart className="w-8 h-8 text-slate-300" />
             </div>
             <div className="space-y-2">
               <p className="text-slate-900 text-lg font-semibold">Your wishlist is empty</p>
               <p className="text-slate-500 text-sm">Save the items you love to revisit them later.</p>
             </div>
             <button
                onClick={() => navigate("/")}
                className="px-8 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition-colors text-sm"
              >
                Discover Collection
              </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {wishlist.map((item, index) => {
              const id = item.product_id || item.id;
              const name = item.product_name || item.name;
              const image = resolveImageUrl(item.image || item.product_images || item.images);
              
              return (
                <div
                  key={id}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="group animate-in fade-in slide-in-from-bottom duration-1000 fill-mode-both"
                >
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md group/card">
                    <div className="relative aspect-[4/5] bg-slate-50 overflow-hidden">
                      <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-contain p-6 transition-transform duration-700 group-hover/card:scale-105"
                      />
                      
                      <button
                        onClick={() => handleRemoveFromWishlist(item)}
                        className="absolute top-4 right-4 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-white transition-all shadow-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="absolute inset-x-4 bottom-4 translate-y-4 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 transition-all duration-300">
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="w-full bg-slate-900 text-white py-3 rounded-xl text-xs font-semibold shadow-lg flex items-center justify-center gap-2 hover:bg-slate-800 active:scale-95 transition-all"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          Move to Bag
                        </button>
                      </div>
                    </div>

                    <div className="p-5 text-center space-y-1.5 border-t border-slate-100">
                       <h3 className="text-lg font-semibold text-slate-900 truncate px-2 hover:text-rose-600 transition-colors">
                        {name}
                       </h3>
                       <p className="text-md font-medium text-slate-600">₹{item.price}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Accent */}
        <div className="mt-20 pt-10 border-t border-slate-200 flex flex-col items-center gap-4 opacity-40 animate-in fade-in duration-1000">
           <p className="text-xs font-medium text-slate-500">Vasmi Signature Quality</p>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
