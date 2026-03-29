import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  Package,
  Truck,
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  Calendar,
  Search,
  RefreshCw,
  Eye,
  Sparkles,
  ArrowLeft,
  XCircle,
  Filter,
  ArrowRight
} from "lucide-react";
import axios from "axios";

const OrderTracking = () => {
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [dateFilter, setDateFilter] = useState("all");
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");

  const fetchOrders = async (showRetryIndicator = false) => {
    if (!userId) {
      setLoading(false);
      setError("User not authenticated");
      return;
    }

    try {
      if (showRetryIndicator) setRetrying(true);
      else setLoading(true);
      setError(null);

      const res = await axios.get(`${API_BASE_URL}/api/order/user/${userId}`);
      if (res.data && Array.isArray(res.data.orders)) {
        setOrders(res.data.orders);
      } else {
        setError("Unexpected response format");
        setOrders([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
      setOrders([]);
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  const toggleOrderExpansion = (orderId) =>
    setExpandedOrder(expandedOrder === orderId ? null : orderId);

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": return <CheckCircle className="w-4 h-4" />;
      case "shipped": return <Truck className="w-4 h-4" />;
      case "processing": return <Clock className="w-4 h-4" />;
      case "cancelled": return <XCircle className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": return "bg-green-600 text-white shadow-xl shadow-green-900/10";
      case "shipped": return "bg-green-500 text-white shadow-xl shadow-green-900/10";
      case "processing": return "bg-slate-900 text-white shadow-xl shadow-slate-900/10";
      case "cancelled": return "bg-red-500 text-white shadow-xl shadow-red-900/10";
      default: return "bg-slate-400 text-white shadow-xl shadow-slate-400/10";
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString("en-IN", {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return "Invalid Date";
    }
  };

  const filteredOrders = [...orders].sort((a, b) => new Date(b.order_date) - new Date(a.order_date)).filter((order) => {
    const matchesStatus = filterStatus === "all" || order.status?.toLowerCase() === filterStatus;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || order.order_id?.toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  const ordersToDisplay = showAllOrders ? filteredOrders : filteredOrders.slice(0, 5);

  if (loading && !retrying) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-green-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em]">Tracking Packages...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-10 px-4 md:px-8 relative">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Navigation & Header */}
        <div className="mb-12 space-y-8">
           <div className="flex justify-between items-center">
             <button onClick={() => navigate(-1)} className="group flex items-center text-slate-500 hover:text-slate-900 transition-colors text-xs font-semibold uppercase tracking-wider">
               <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
               Storefront
             </button>
             <button onClick={() => fetchOrders(true)} disabled={retrying} className="text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
               <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
               Refresh
             </button>
           </div>

           <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
                  Order History
                </h1>
                <p className="text-slate-500 font-medium text-base">
                  Manage, track, and review your previous acquisitions.
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                 <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search ID..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-medium focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 w-full sm:w-56 transition-colors shadow-sm placeholder:text-slate-400"
                    />
                 </div>
                 <div className="relative">
                 <select 
                   value={filterStatus}
                   onChange={(e) => setFilterStatus(e.target.value)}
                   className="pl-4 pr-10 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-medium focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 appearance-none cursor-pointer w-full sm:w-auto shadow-sm transition-colors"
                 >
                    <option value="all">Every State</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">In Transit</option>
                    <option value="delivered">Received</option>
                    <option value="cancelled">Cancelled</option>
                 </select>
                 <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                 </div>
              </div>
           </div>
        </div>

        {/* Stats Section */}
        {orders.length > 0 && (
           <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {[
                { label: "Total Orders", value: orders.length, icon: Package },
                { label: "In Transit", value: orders.filter(o => o.status?.toLowerCase() === "shipped").length, icon: Truck },
                { label: "Received", value: orders.filter(o => o.status?.toLowerCase() === "delivered").length, icon: CheckCircle },
                { label: "Processing", value: orders.filter(o => o.status?.toLowerCase() === "processing").length, icon: Clock },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 transition-colors shadow-sm flex items-center gap-4">
                   <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
                      <stat.icon className="w-5 h-5 text-slate-500" />
                   </div>
                   <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                      <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                   </div>
                </div>
              ))}
           </div>
        )}

        {/* Orders List */}
        <div className="space-y-4">
          {ordersToDisplay.length > 0 ? (
            ordersToDisplay.map((order, index) => (
              <div
                key={order.order_id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors shadow-sm overflow-hidden"
              >
                {/* Card Header */}
                <div 
                  className="p-5 md:p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
                  onClick={() => toggleOrderExpansion(order.order_id)}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6">
                     <div className="relative w-20 h-20 bg-[#FAF9F6] rounded-lg border border-slate-100 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden">
                        {order.items?.[0]?.product_images ? (
                          <img 
                            src={`${API_BASE_URL}/uploads/products/${JSON.parse(order.items[0].product_images)[0]}`} 
                            className="w-full h-full object-cover" 
                            alt="" 
                            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                          />
                        ) : null}
                        <div className="hidden w-full h-full items-center justify-center text-slate-300">
                           <Package className="w-6 h-6" />
                        </div>
                        {order.items?.length > 1 && (
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-slate-900 border-2 border-white rounded-full flex items-center justify-center text-[10px] font-bold text-white leading-none">
                             +{order.items.length - 1}
                          </div>
                        )}
                     </div>
                     
                     <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">#{order.order_id}</p>
                          <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                          <p className="text-xs font-semibold text-slate-500">{formatDate(order.order_date)}</p>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 tracking-tight truncate max-w-sm">
                           {order.items?.[0]?.product_name || "Order Items"}
                        </h3>
                        <p className="text-base font-bold text-slate-900">₹{Number(order.total_amount).toFixed(2)}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0 w-full md:w-auto">
                     <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 uppercase tracking-wider">
                        {getStatusIcon(order.status)}
                        <span>{order.status || "Processing"}</span>
                     </div>
                     
                     <div className="flex items-center gap-2">
                        <button 
                           onClick={(e) => { e.stopPropagation(); navigate(`/order-detail/${order.order_id}`); }}
                           className="hidden sm:flex px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors items-center gap-2 text-xs font-semibold uppercase tracking-wider shadow-sm"
                        >
                           <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                        <button 
                           onClick={(e) => { e.stopPropagation(); navigate(`/order-detail/${order.order_id}`); }}
                           className="sm:hidden w-10 h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors flex flex-shrink-0 items-center justify-center shadow-sm"
                        >
                           <ArrowRight className="w-4 h-4" />
                        </button>
                        <div className={`w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 transition-transform duration-300 ${expandedOrder === order.order_id ? 'rotate-180' : ''}`}>
                           <ChevronDown className="w-4 h-4" />
                        </div>
                     </div>
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedOrder === order.order_id && (
                   <div className="border-t border-slate-100 bg-[#FAF9F6]">
                      <div className="p-5 md:p-6 grid lg:grid-cols-2 gap-8">
                         <div className="space-y-4">
                            <h4 className="text-xs font-semibold text-slate-700 tracking-tight flex items-center gap-2">
                               <Package className="w-4 h-4 text-slate-500" /> Item Manifest
                            </h4>
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                               {order.items?.map((item) => (
                                  <div key={item.order_item_id} className="bg-white rounded-xl p-3 flex items-center gap-4 border border-slate-200 shadow-sm">
                                     <div className="w-14 h-14 bg-[#FAF9F6] rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0 border border-slate-100">
                                        {item.product_images ? (
                                           <img src={`${API_BASE_URL}/uploads/products/${JSON.parse(item.product_images)[0]}`} className="w-full h-full object-cover" alt="" />
                                        ) : <Package className="w-5 h-5 text-slate-300" />}
                                     </div>
                                     <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-900 truncate tracking-tight">{item.product_name}</p>
                                        <p className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">
                                           Qty: {item.quantity} · ₹{Number(item.price).toFixed(2)} / ea
                                        </p>
                                     </div>
                                  </div>
                               ))}
                            </div>
                         </div>

                         <div className="space-y-6">
                            <div className="space-y-4">
                               <h4 className="text-xs font-semibold text-slate-700 tracking-tight flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-slate-500" /> Shipping Address
                               </h4>
                               <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-200 shadow-sm space-y-2 text-sm text-slate-600 leading-relaxed">
                                  <p className="font-semibold text-slate-900">{order.address_name}</p>
                                  <p className="font-medium">{order.address}</p>
                                  <p className="font-medium">{order.city} {order.zipCode}</p>
                                  <div className="flex items-center gap-2 pt-2 text-slate-500 border-t border-slate-100">
                                     <Phone className="w-4 h-4" />
                                     <span className="font-medium">{order.address_phone}</span>
                                  </div>
                               </div>
                            </div>

                            {order.tracking_id && (
                               <div className="space-y-4">
                                  <h4 className="text-xs font-semibold text-slate-700 tracking-tight flex items-center gap-2">
                                     <Truck className="w-4 h-4 text-slate-500" /> Logistics Tracking
                                  </h4>
                                  <div className="bg-slate-900 text-white p-5 rounded-xl shadow-md space-y-3 relative overflow-hidden">
                                     <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl -mr-12 -mt-12"></div>
                                     <div className="relative z-10 space-y-2">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Tracking ID</p>
                                        <p className="text-lg font-semibold tracking-wider text-rose-50">{order.tracking_id}</p>
                                        {order.estimated_delivery && (
                                           <div className="pt-2 flex items-center gap-2 text-xs font-medium text-slate-300">
                                              <Clock className="w-4 h-4" />
                                              <span>ETA: {formatDate(order.estimated_delivery)}</span>
                                শিক্ষক</div>
                                        )}
                                     </div>
                                  </div>
                               </div>
                            )}
                         </div>
                      </div>
                   </div>
                )}
              </div>
            ))
          ) : (
            <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 shadow-sm space-y-6">
               <div className="w-20 h-20 bg-[#FAF9F6] rounded-full flex items-center justify-center mx-auto border border-slate-100">
                  <Package className="w-8 h-8 text-slate-300" />
               </div>
               <div className="space-y-1">
                 <p className="text-xl font-semibold text-slate-900 tracking-tight">No orders found</p>
                 <p className="text-slate-500 font-medium text-sm">We couldn't find any orders matching your criteria.</p>
               </div>
               <button onClick={() => navigate("/")} className="px-8 py-3 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-colors shadow-sm text-sm inline-flex items-center gap-2">
                 <Search className="w-4 h-4" /> Start Shopping
               </button>
            </div>
          )}
        </div>

        {/* View All Toggle */}
        {filteredOrders.length > 5 && (
           <div className="mt-10 text-center">
              <button 
                onClick={() => setShowAllOrders(!showAllOrders)}
                className="group inline-flex items-center gap-3 bg-white border border-slate-300 px-6 py-3 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-colors shadow-sm text-sm font-semibold tracking-wide text-slate-900"
              >
                 <span>{showAllOrders ? 'Show Less' : 'View Full History'}</span>
                 <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${showAllOrders ? 'rotate-180' : ''}`} />
              </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
