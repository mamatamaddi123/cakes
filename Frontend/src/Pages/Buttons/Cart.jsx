import { API_BASE_URL } from "../../config";
import React, { useState, useContext, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { useCart } from "../../Context/CartContext";
import { 
  Minus, 
  Plus, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Loader2,
  PackageX,
  ArrowLeft,
  Heart,
  Sparkles,
  Truck
} from "lucide-react";

const Cart = () => {
  const { user } = useContext(UserContext);
  const {
    cartItems,
    isLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
  } = useCart();

  const navigate = useNavigate();
  const [formattedCartItems, setFormattedCartItems] = useState([]);
  const [updatingItems, setUpdatingItems] = useState(new Set());
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (cartItems && cartItems.length > 0) {
      const formatted = cartItems.map((item) => {
        let images = [];
        if (item.product_images) {
          try {
            if (typeof item.product_images === 'string' && 
                (item.product_images.startsWith('[') || item.product_images.startsWith('{"'))) {
              images = JSON.parse(item.product_images);
            } else if (Array.isArray(item.product_images)) {
              images = item.product_images;
            } else if (typeof item.product_images === 'string') {
              images = [item.product_images];
            }
          } catch (error) { images = []; }
        }

        let firstImage = "https://placehold.co/400x400/FAF9F6/94a3b8?text=Creation";
        if (images.length > 0) {
          const img = images[0];
          firstImage = img.startsWith('http') ? img : `${API_BASE_URL}/uploads/products/${img}`;
        }

        return {
          ...item,
          parsed_images: images,
          first_image: firstImage
        };
      });
      setFormattedCartItems(formatted);
    } else {
      setFormattedCartItems([]);
    }
  }, [cartItems]);

  const handleUpdateQuantity = async (cartId, currentQty, change) => {
    const newQuantity = currentQty + change;
    if (newQuantity < 1) return;
    setFormattedCartItems(prevItems => 
      prevItems.map(item => item.cart_id === cartId ? { ...item, quantity: newQuantity } : item)
    );
    setUpdatingItems(prev => new Set(prev).add(cartId));
    try { await updateQuantity(cartId, newQuantity); } catch (err) {} 
    finally { setUpdatingItems(prev => { const next = new Set(prev); next.delete(cartId); return next; }); }
  };

  const handleRemoveFromCart = async (cartId) => {
    setUpdatingItems(prev => new Set(prev).add(cartId));
    try { await removeFromCart(cartId); } catch (err) {} 
    finally { setUpdatingItems(prev => { const next = new Set(prev); next.delete(cartId); return next; }); }
  };

  const calculateLocalTotal = () => {
    return formattedCartItems.reduce((total, item) => {
      return total + (item.quantity * (parseFloat(item.price || item.product_price || 0)));
    }, 0);
  };

  const subtotal = calculateLocalTotal();
  const total = subtotal - discount;

  if (isLoading && formattedCartItems.length === 0) {
    return (
      <div className="min-h-[60vh] bg-white flex flex-col items-center justify-center gap-4 border-t border-slate-100">
        <div className="w-8 h-8 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-slate-500 tracking-wide">Evaluating Selections</p>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen pt-8 pb-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Area */}
        <div className="mb-10 space-y-6">
           <button onClick={() => navigate(-1)} className="group flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-rose-600 transition-colors">
             <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Store
           </button>
           
           <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 pb-6">
              <div className="space-y-1">
                 <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
                   Your Shopping Cart
                 </h1>
              </div>
           </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          
          {/* Main Cart Items */}
          <div className="flex-1 space-y-8">
            {formattedCartItems.length === 0 ? (
              <div className="py-12 text-center space-y-5 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                 <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto transition-transform duration-500">
                    <PackageX className="w-8 h-8 text-slate-300" />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-2xl font-medium text-slate-800 tracking-tight">Your cart is empty</h3>
                    <p className="text-sm text-slate-500 tracking-wide">Find something delicious in our collection!</p>
                 </div>
                 <button onClick={() => navigate("/category/all")} className="mt-4 px-8 py-3 bg-slate-900 text-white rounded-lg text-sm font-medium tracking-wide hover:bg-rose-600 transition-colors shadow-md">
                    Continue Shopping
                 </button>
              </div>
            ) : (
              <div className="space-y-4">
                {formattedCartItems.map((item) => (
                  <div key={item.cart_id} className="group relative bg-white rounded-xl p-3 md:p-4 border border-slate-200 hover:border-slate-300 transition-colors shadow-sm">
                    {updatingItems.has(item.cart_id) && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-50 rounded-xl flex items-center justify-center animate-pulse">
                         <div className="w-5 h-5 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                       <Link to={`/product/${item.product_id}`} className="w-20 h-20 md:w-24 md:h-24 bg-[#FAF9F6] rounded-lg overflow-hidden flex-shrink-0 border border-slate-100">
                          <img src={item.first_image} alt={item.product_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                       </Link>
                       <div className="flex-1 flex flex-col space-y-3 w-full">
                          <div className="flex justify-between items-start gap-4">
                             <div className="space-y-1">
                                <Link to={`/product/${item.product_id}`}>
                                   <h3 className="text-lg md:text-xl font-medium text-slate-900 tracking-tight hover:text-rose-600 transition-colors">
                                      {item.product_name}
                                   </h3>
                                </Link>
                                <p className="text-sm font-medium text-slate-500">
                                   <div className="flex items-center gap-2">
                                      <span className="text-sm font-bold text-slate-900">
                                         ₹{parseFloat(item.price || 0).toFixed(0)}
                                      </span>
                                      {item.discount > 0 && (
                                         <span className="text-xs text-slate-400 line-through">
                                            ₹{Math.round(parseFloat(item.price || 0) / (1 - item.discount / 100))}
                                         </span>
                                      )}
                                   </div>
                                   {item.discount > 0 && (
                                      <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">
                                         {item.discount}% OFF
                                      </span>
                                   )}

                                </p>
                             </div>
                             <div className="text-right">
                                <p className="text-lg font-semibold text-slate-900">
                                   ₹{(parseFloat(item.price || 0) * item.quantity).toFixed(0)}
                                </p>
                             </div>
                          </div>
                          
                          <div className="flex items-center justify-between w-full pt-2">
                             <div className="flex items-center bg-[#FAF9F6] border border-slate-200 rounded-lg p-1">
                                <button onClick={() => handleUpdateQuantity(item.cart_id, item.quantity, -1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-colors">
                                   <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-10 text-center text-sm font-semibold text-slate-900 select-none">{item.quantity}</span>
                                <button onClick={() => handleUpdateQuantity(item.cart_id, item.quantity, 1)} className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-colors">
                                   <Plus className="w-4 h-4" />
                                </button>
                             </div>
                             <button onClick={() => handleRemoveFromCart(item.cart_id)} className="text-sm font-medium text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-rose-50">
                                <Trash2 className="w-4 h-4" /> Remove
                             </button>
                          </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

        
          </div>

          {/* Checkout Details Sidebar */}
          <div className="w-full lg:w-[320px] xl:w-[360px]">
             <div className="bg-white rounded-xl p-4 md:p-5 border border-slate-200 shadow-sm sticky top-32">
                <div className="space-y-4">
                   <div>
                      <h2 className="text-lg font-semibold text-slate-900 tracking-tight border-b border-slate-100 pb-3">Order Summary</h2>
                   </div>

                    <div className="space-y-3 pt-2">
                       <div className="flex justify-between items-center text-slate-600">
                          <span className="text-sm font-medium">Subtotal ({formattedCartItems.length} items)</span>
                          <span className="font-semibold text-slate-900">₹{subtotal.toFixed(0)}</span>
                       </div>
                       {formattedCartItems.reduce((acc, item) => acc + (item.discount > 0 ? (item.price / (1 - item.discount / 100) - item.price) * item.quantity : 0), 0) > 0 && (
                          <div className="flex justify-between items-center text-green-600">
                             <span className="text-sm font-medium">Total Savings</span>
                             <span className="font-bold">- ₹{Math.round(formattedCartItems.reduce((acc, item) => acc + (item.discount > 0 ? (item.price / (1 - item.discount / 100) - item.price) * item.quantity : 0), 0))}</span>
                          </div>
                       )}
                       <div className="flex justify-between items-center text-slate-600">
                          <span className="text-sm font-medium">Shipping Fee</span>
                          <span className="text-sm font-medium italic">Calculated at checkout</span>
                       </div>
                    </div>

                   <div className="pt-4 border-t border-slate-100 space-y-4">
                      <div className="flex justify-between items-end">
                         <p className="text-base font-semibold text-slate-900">Estimated Total</p>
                         <p className="text-2xl font-bold tracking-tight text-rose-600">₹{total.toFixed(0)}</p>
                      </div>

                      <div className="space-y-2 pt-2">
                         <button 
                           onClick={() => {
                             if (user) {
                               navigate("/checkout-address");
                             } else {
                               navigate("/checkout-login");
                             }
                           }}
                           disabled={formattedCartItems.length === 0}
                           className="w-full py-3 bg-slate-900 hover:bg-rose-600 text-white rounded-lg text-sm font-semibold tracking-wide transition-colors shadow-md disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                         >
                           Proceed to Checkout
                           <ArrowRight className="w-4 h-4" />
                         </button>
                         {formattedCartItems.length !== 0 && (
                           <button onClick={clearCart} className="w-full text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-800 transition-colors py-2 hover:underline underline-offset-4">
                              Clear Cart
                           </button>
                         )}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
