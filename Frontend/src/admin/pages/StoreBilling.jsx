import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  FaSearch, FaPlus, FaMinus, FaTrash, FaPrint, FaUser, 
  FaCashRegister, FaShoppingCart, FaBox, FaTimes, FaCalculator,
  FaCreditCard, FaMoneyBillWave, FaQrcode 
} from "react-icons/fa";
import { toast } from "react-toastify";

const StoreBilling = () => {
  // State
  const [products, setProducts] = useState([]); // For search suggestions
  const [allProducts, setAllProducts] = useState([]); // Cache for all products
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "" });
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [companySettings, setCompanySettings] = useState(null);
  const [lastVoucherNo, setLastVoucherNo] = useState(null);
  const [lastOrderId, setLastOrderId] = useState(null);
  const searchInputRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Initial Data Fetch
  useEffect(() => {
    fetchSettings();
    fetchAllProducts();
  }, []);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/settings`);
      if (response.data.success) {
        setCompanySettings(response.data.settings);
      }
    } catch (error) {
      console.error("Failed to fetch settings", error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/store-billing/products/search?query=ALL`, {
         headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      if (response.data.success) {
        setAllProducts(response.data.products);
      }
    } catch (error) {
      console.error("Failed to fetch all products for cache", error);
    }
  };

  // Search Logic
  const searchProducts = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setProducts([]);
      setShowSuggestions(false);
      return;
    }
    setSearching(true);
    setShowSuggestions(true);

    // Filter logic
    let filtered = [];
    if (allProducts.length > 0) {
       const lowerQuery = query.toLowerCase();
       filtered = allProducts.filter(p => 
        p.product_name.toLowerCase().includes(lowerQuery) || 
        (p.sku && p.sku.toLowerCase().includes(lowerQuery))
      ).slice(0, 10);
    } else {
        // Fallback or API call if needed (though usually allProducts is populated)
        try {
            const response = await axios.get(`${API_BASE_URL}/api/admin/store-billing/products/search?query=${query}`, {
              headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
            });
            if (response.data.success) {
              filtered = response.data.products;
            }
        } catch (error) {
            console.error("Search error:", error);
        }
    }

    // Auto-add if exact match on SKU (Barcode scanning scenario)
    const exactMatch = filtered.find(p => p.sku && p.sku.toLowerCase() === query.toLowerCase().trim());
    if (exactMatch) {
        addToCart(exactMatch);
        // Toast optional, maybe sound effect?
        // Removed toast as per request
        setSearching(false);
        setSearching(false);
        return; 
    }

    setProducts(filtered);
    setSearching(false);
  };

  // Cart Management
  const addToCart = (product) => {
    const existing = cart.find(item => item.product_id === product.product_id);
    if (existing) {
      setCart(cart.map(item => item.product_id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    // Clear search after adding
    setSearchQuery("");
    setProducts([]);
    setShowSuggestions(false);
    // Focus back on search input
    // searchInputRef.current?.querySelector('input')?.focus(); 
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.product_id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => {
    const price = parseFloat(item.price) || 0;
    return sum + (price * item.quantity);
  }, 0);
  const tax = 0; 
  const total = subtotal + tax;

  // Helpers
  const getProductImage = (images) => {
    if (!images) return null;
    try {
      const parsed = typeof images === 'string' ? JSON.parse(images) : images;
      if (Array.isArray(parsed) && parsed.length > 0) {
         const image = parsed[0];
         return image.startsWith('http') ? image : `${API_BASE_URL}/uploads/products/${image}`;
      }
      return null;
    } catch (e) {
      return typeof images === 'string' && !images.startsWith('[') 
        ? (images.startsWith('http') ? images : `${API_BASE_URL}/uploads/products/${images}`)
        : null;
    }
  };

  // Customer Search
  const handlePhoneChange = async (e) => {
    const phone = e.target.value.replace(/\D/g, '').slice(0, 10);
    setCustomerInfo(prev => ({ ...prev, phone }));

    if (phone.length === 10) {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/admin/store-billing/customer/search?phone=${phone}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
        });
        if (response.data.success) {
          setCustomerInfo(prev => ({ ...prev, name: response.data.customer.fullname }));
          toast.success("Customer found!");
        } else {
             // If not found, clear name so user enters it? Or keep as is.
             // setCustomerInfo(prev => ({ ...prev, name: "" }));
             toast.info("Customer not found. Please enter name.");
        }
      } catch (error) {
        console.error("Customer search error:", error);
      }
    }
  };

  // Checkout Logic
  const handleCheckout = async () => {
    if (cart.length === 0) return toast.error("Cart is empty");
    if (!customerInfo.phone || customerInfo.phone.length < 10) return toast.error("Please enter a valid phone number");
    if (!customerInfo.name) return toast.error("Please enter customer name");

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/admin/store-billing/create`, {
        items: cart,
        customerId: null, // You might want to send the actual ID if found
        paymentMethod,
        totalAmount: total.toFixed(2),
        subtotal: subtotal.toFixed(2),
        discountAmount: (0).toFixed(2),
        taxAmount: tax.toFixed(2),
        customerPhone: customerInfo.phone, // Send phone/name manually if needed by backend to create user
        customerName: customerInfo.name
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      
      if (response.data.success) {
        setLastVoucherNo(response.data.voucherNo);
        setLastOrderId(response.data.orderId);
        toast.success("Order created successfully");
        // Trigger print faster
        setTimeout(() => {
          window.print();
          setCart([]);
          setSearchQuery("");
          setProducts([]);
          setCustomerInfo({ name: "", phone: "" });
        }, 100);
      }
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error(error.response?.data?.message || "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-100 overflow-hidden font-sans text-slate-900">
      
      {/* Left Panel: Billing Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Search Bar Area */}
        <div className="bg-white px-6 py-4 border-b border-slate-200 z-30 flex gap-4 items-center">
          <div className="flex-1 relative" ref={searchInputRef}>
            <div className="relative group">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-green-600 transition-colors" />
              <input 
                type="text" 
                placeholder="Scan barcode or search product..." 
                className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all placeholder:text-slate-400"
                value={searchQuery}
                onChange={(e) => searchProducts(e.target.value)}
                autoFocus
              />
              {searchQuery && (
                <button 
                  onClick={() => { setSearchQuery(""); setProducts([]); setShowSuggestions(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-200 rounded-full transition-all"
                >
                  <FaTimes size={12} />
                </button>
              )}
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && (
               <div className="absolute top-full left-0 w-full bg-white rounded-xl shadow-xl border border-slate-200 mt-2 max-h-[60vh] overflow-y-auto custom-scrollbar overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
                 {searching ? (
                   <div className="p-8 flex items-center justify-center text-slate-400 gap-3">
                     <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                     <span className="text-sm font-medium">Searching inventory...</span>
                   </div>
                 ) : products.length > 0 ? (
                   <div className="divide-y divide-slate-50">
                     {products.map((product) => (
                       <div 
                         key={product.product_id}
                         onClick={() => addToCart(product)}
                         className="flex items-center gap-3 p-3 hover:bg-green-50 cursor-pointer transition-colors group"
                       >
                         <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0">
                           {getProductImage(product.product_images) ? (
                             <img src={getProductImage(product.product_images)} alt="" className="w-full h-full object-cover" />
                           ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-300"><FaBox /></div>
                           )}
                         </div>
                         <div className="flex-1 min-w-0">
                           <h4 className="font-bold text-slate-700 text-sm truncate group-hover:text-green-700">{product.product_name}</h4>
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400 font-medium">SKU: {product.sku || 'N/A'}</span>
                           </div>
                         </div>
                         <div className="text-right">
                           <div className="font-bold text-green-600 text-sm">₹{parseFloat(product.price).toFixed(2)}</div>
                         </div>
                       </div>
                     ))}
                   </div>
                 ) : searchQuery ? (
                   <div className="p-6 text-center text-slate-400">
                     <p className="text-sm">No products found</p>
                   </div>
                 ) : null}
               </div>
            )}
          </div>
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg border border-slate-200 text-slate-500 text-xs font-medium">
             <FaCalculator /> POS Mode
          </div>
        </div>

        {/* Cart Listing Area */}
        <div className="flex-1 overflow-hidden p-4 lg:p-6 flex flex-col bg-slate-50/50">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
            {/* Table Header */}
            <div className="bg-white border-b border-slate-100 px-4 py-3 flex text-[10px] font-black text-slate-400 uppercase tracking-widest">
               <div className="flex-1">Product</div>
               <div className="w-24 text-center">Qty</div>
               <div className="w-24 text-right">Price</div>
               <div className="w-24 text-right">Total</div>
               <div className="w-10 text-center"></div>
            </div>

            {/* Table Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-300">
                  <FaShoppingCart className="text-4xl mb-3 opacity-20" />
                  <p className="text-sm font-medium">Cart is empty</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {cart.map((item) => (
                    <div key={item.product_id} className="flex items-center px-3 py-2 hover:bg-slate-50 rounded-lg transition-colors group border border-transparent hover:border-slate-100">
                      <div className="flex-1 flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-slate-50 border border-slate-100 rounded-md overflow-hidden flex-shrink-0">
                          {getProductImage(item.product_images) ? (
                            <img src={getProductImage(item.product_images)} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300"><FaBox size={10} /></div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-slate-700 text-xs truncate">{item.product_name}</h4>
                          <p className="text-[10px] text-slate-400 truncate">₹{parseFloat(item.price).toFixed(2)}</p>
                        </div>
                      </div>
                      
                      <div className="w-24 flex justify-center">
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-md h-7">
                          <button 
                            onClick={() => updateQuantity(item.product_id, -1)}
                            className="w-7 h-full flex items-center justify-center hover:bg-slate-200 text-slate-500 transition-colors"
                          >
                            <FaMinus size={8} />
                          </button>
                          <input 
                             type="text" 
                             readOnly 
                             value={item.quantity} 
                             className="w-8 text-center font-bold text-xs bg-transparent focus:outline-none text-slate-700"
                          />
                          <button 
                            onClick={() => updateQuantity(item.product_id, 1)}
                            className="w-7 h-full flex items-center justify-center hover:bg-green-100 text-green-600 transition-colors"
                          >
                            <FaPlus size={8} />
                          </button>
                        </div>
                      </div>

                      <div className="w-24 text-right font-medium text-slate-500 text-xs">
                        ₹{parseFloat(item.price).toFixed(2)}
                      </div>

                      <div className="w-24 text-right font-bold text-slate-900 text-xs">
                        ₹{(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </div>

                      <div className="w-10 flex justify-center">
                        <button 
                          onClick={() => removeFromCart(item.product_id)}
                          className="w-6 h-6 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                        >
                          <FaTrash size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Summary & Checkout */}
      <div className="w-full lg:w-80 bg-white border-l border-slate-200 flex flex-col shadow-xl z-20 h-[40vh] lg:h-auto">
        {/* Header with Customer Info */}
        <div className="p-5 bg-slate-50 border-b border-slate-200">
          <h2 className="text-sm font-black text-slate-800 flex items-center gap-2 mb-3 uppercase tracking-wide">
             Customer
          </h2>
          <div className="space-y-2">
             <input 
                type="text" 
                placeholder="Phone (Required)"
                value={customerInfo.phone}
                onChange={handlePhoneChange}
                maxLength={10}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder:font-medium"
                autoComplete="off"
             />
             <input 
                type="text" 
                placeholder="Name"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder:font-medium"
             />
          </div>
        </div>

        {/* Payment Methods */}
        <div className="p-5 border-b border-slate-200">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Payment Mode</h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'Cash', icon: <FaMoneyBillWave /> }, 
              { id: 'UPI', icon: <FaQrcode /> }, 
              { id: 'Card', icon: <FaCreditCard /> }
            ].map((method) => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-lg border-2 transition-all ${
                  paymentMethod === method.id 
                    ? "border-green-600 bg-green-50 text-green-700" 
                    : "border-slate-100 bg-white text-slate-400 hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="text-sm">{method.icon}</span>
                <span className="text-[9px] uppercase font-black tracking-wider">{method.id}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bill Summary */}
        <div className="flex-1 p-5 flex flex-col justify-end bg-slate-50/50 space-y-2">
           <div className="flex justify-between items-center text-xs font-medium text-slate-500">
             <span>Items ({cart.length})</span>
             <span className="text-slate-800 font-bold">₹{subtotal.toFixed(2)}</span>
           </div>
          
           
           <div className="my-2 border-t border-slate-200 border-dashed"></div>
           
           <div className="flex justify-between items-end">
             <span className="text-xs font-black text-slate-800 uppercase tracking-wide">Total</span>
             <span className="text-2xl font-black text-green-600 tracking-tight">₹{total.toFixed(2)}</span>
           </div>
        </div>

        {/* Action Button */}
        <div className="p-5 bg-white border-t border-slate-200">
          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                 <FaPrint size={14} />
                 <span>Print Receipt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hidden Printable Receipt */}
       <div id="printable-receipt" className="hidden">
        <div className="bg-white text-black p-2 w-[80mm] mx-auto font-mono text-[10px] leading-tight">
          <div className="text-center mb-2">
            <h1 className="font-bold text-sm uppercase mb-1">{companySettings?.company_name || 'Vasmi Store'}</h1>
            <p>{companySettings?.address || 'Shop No. 1, Vasmi Complex, Main Road'}</p>
            <p>Ph: {companySettings?.phone || '+91 9876543210'}</p>
            <p>GSTIN: {companySettings?.gst_no || '27ABCDE1234F1Z5'}</p>
            {companySettings?.email && <p>Email: {companySettings.email}</p>}
          </div>
          
          <div className="border-b border-black border-dashed my-2"></div>
          
          <div className="flex justify-between">
            <span>Bill No: {lastOrderId || '---'}</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Voucher No: {lastVoucherNo || '---'}</span>
            <span>{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div className="flex justify-between">
            <span>Cashier: Admin</span>
          </div>
          
          <div className="border-b border-black border-dashed my-2"></div>
          
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="py-1 w-[40%]">Item</th>
                <th className="py-1 text-center w-[15%]">Qty</th>
                <th className="py-1 text-right w-[20%]">Rate</th>
                <th className="py-1 text-right w-[25%]">Amt</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item, index) => (
                <tr key={index}>
                  <td className="py-1 truncate pr-1" style={{maxWidth: '30mm'}}>{item.product_name}</td>
                  <td className="py-1 text-center">{item.quantity}</td>
                  <td className="py-1 text-right">{parseFloat(item.price).toFixed(2)}</td>
                  <td className="py-1 text-right">{(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="border-b border-black border-dashed my-2"></div>
          
          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Total Items:</span>
              <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Sub Total:</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="border-b border-black border-dashed my-1"></div>
            
            <div className="flex justify-between font-bold text-sm my-1">
              <span>GRAND TOTAL:</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            
            <div className="border-b border-black border-dashed my-1"></div>
            
            <div className="flex justify-between text-[9px]">
               <span>Payment Mode:</span>
               <span className="uppercase">{paymentMethod}</span>
            </div>
          </div>
          
          <div className="border-b border-black border-dashed my-2"></div>
          
          <div className="text-center">
            <p className="font-bold">Thank You! Visit Again</p>
            <p className="mt-1 text-[8px]">* This is a computer generated invoice *</p>
          </div>
        </div>
      </div>

       <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        @media print {
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; }
          #printable-receipt {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background-color: white;
            z-index: 9999;
          }
          @page { size: 80mm auto; margin: 0; }
        }
      `}</style>
    </div>
  );
};

export default StoreBilling;
