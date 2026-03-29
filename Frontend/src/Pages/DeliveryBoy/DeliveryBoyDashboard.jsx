import { API_BASE_URL } from "../../config";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaMotorcycle, FaBox, FaMapMarkerAlt, FaCheckCircle, FaRupeeSign, FaHistory, FaSignOutAlt, FaLeaf, FaPhone } from "react-icons/fa";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const DeliveryBoyDashboard = () => {
  const [activeTab, setActiveTab] = useState("assigned");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ todayCash: 0, totalDeliveries: 0 });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [selectedOrderForOtp, setSelectedOrderForOtp] = useState(null);
  const [otpInput, setOtpInput] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/delivery-boy/stats`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error("Fetch stats error:", error);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === "assigned" ? "/api/delivery-boy/assigned" : "/api/delivery-boy/history";
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      console.log("Active Tab:", activeTab);
      console.log("Fetched Orders:", response.data.orders);
      setOrders(response.data.orders);
    } catch (error) {
      console.error("Fetch orders error:", error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, [activeTab]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      let endpoint = status === 'out_for_delivery' ? `/api/delivery-boy/out-for-delivery/${orderId}` : `/api/delivery-boy/delivered/${orderId}`;
      let body = {};
      const order = orders.find(o => o.id === orderId);

      if (status === 'delivered') {
          if (order.payment_method === 'cod') {
              body.collectedAmount = order.total_amount;
          } else {
              // Open OTP modal for online orders
              setSelectedOrderForOtp(orderId);
              setOtpInput("");
              setShowOtpModal(true);
              return; // Stop here, wait for modal
          }
      }
      
      const response = await axios.put(`${API_BASE_URL}${endpoint}`, body, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      
      if (response.data.success) {
        toast.success(`Order marked as ${status.replace(/_/g, ' ')}`);
        fetchOrders();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const handleOtpSubmit = async () => {
    if (!otpInput || otpInput.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const endpoint = `/api/delivery-boy/delivered/${selectedOrderForOtp}`;
      const body = { otp: otpInput };
      
      const response = await axios.put(`${API_BASE_URL}${endpoint}`, body, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      
      if (response.data.success) {
        toast.success("Order delivered successfully");
        setShowOtpModal(false);
        setOtpInput("");
        setSelectedOrderForOtp(null);
        fetchOrders();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Header Simplified */}
      <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <FaLeaf className="text-white text-sm" />
              </div>
            <div>
              <h1 className="text-base font-black tracking-tight">Delivery Tasks</h1>
              <p className="text-[10px] text-slate-400 font-bold">Welcome, {JSON.parse(localStorage.getItem("adminData"))?.name || "Partner"}</p>
            </div>
        </div>
        <button onClick={handleLogout} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
          <FaSignOutAlt className="text-white text-sm" />
        </button>
      </div>
      
      <div className="px-6 mt-4 flex gap-4">
          <div className="bg-white p-4 rounded-2xl flex-1 border border-slate-200 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Today Cash Collected</p>
              <div className="flex items-center gap-1">
                  <FaRupeeSign className="text-green-500 text-xs" />
                  <span className="text-lg font-black">{parseFloat(stats.todayCash || 0).toLocaleString()}</span>
              </div>
          </div>
          <div className="bg-white p-4 rounded-2xl flex-1 border border-slate-200 shadow-sm">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Total Deliveries</p>
              <div className="flex items-center gap-2">
                  <FaBox className="text-blue-500 text-xs" />
                  <span className="text-lg font-black">{stats.totalDeliveries}</span>
              </div>
          </div>
      </div>

      {/* Tabs */}
      <div className="px-6 mt-6 relative z-10">
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex gap-2">
          <button 
            onClick={() => setActiveTab("assigned")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${activeTab === 'assigned' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
          >
            <FaMotorcycle /> Assigned
          </button>
          <button 
            onClick={() => setActiveTab("history")}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${activeTab === 'history' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
          >
            <FaHistory /> History
          </button>
        </div>
      </div>

      {/* Date Filter for History Tab */}
      {/* Date Filter for History Tab */}
      {activeTab === 'history' && (
        <div className="px-6 mt-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Filter History</h3>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 block mb-1">From</label>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 block mb-1">To</label>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>
            </div>
          </div>
          
          <div className="mt-4 bg-slate-900 text-white p-4 rounded-2xl shadow-lg flex justify-between items-center">
             <span className="text-sm font-bold text-slate-300">Deliveries in Range</span>
             <span className="text-xl font-black text-white">
               {orders.filter(order => {
                  if (activeTab === 'assigned') return false;
                  // Use delivered_at or created_at or updated_at as fallback
                  const dateStr = order.delivered_at || order.updated_at || order.created_at;
                  if (!dateStr) return false;
                  const orderDate = new Date(dateStr).toISOString().split('T')[0];
                  return orderDate >= startDate && orderDate <= endDate;
               }).length}
             </span>
          </div>
        </div>
      )}

      {/* Orders List */}
      <div className="p-6 space-y-4">
        {loading ? (
          <div className="text-center py-20 text-slate-400 font-medium">Loading orders...</div>
        ) : orders.filter(order => {
            if (activeTab === 'assigned') return true;
            
            // Filter history by date range
            const dateStr = order.delivered_at || order.updated_at || order.created_at;
            if (!dateStr) return false;
            
            // Use local date string instead of UTC
            const dateObj = new Date(dateStr);
            const localDate = dateObj.toLocaleDateString('en-CA'); // YYYY-MM-DD
            
            return localDate >= startDate && localDate <= endDate;
        }).length === 0 ? (
          <div className="text-center py-20 text-slate-400 font-medium">No orders found for this period</div>
        ) : orders.filter(order => {
            if (activeTab === 'assigned') return true;
            
            // Filter history by date range
            const dateStr = order.delivered_at || order.updated_at || order.created_at;
            if (!dateStr) return false;
            
             // Use local date string instead of UTC
            const dateObj = new Date(dateStr);
            const localDate = dateObj.toLocaleDateString('en-CA'); // YYYY-MM-DD
            
            return localDate >= startDate && localDate <= endDate;
        }).map((order) => (
          <div key={order.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase">Order #{order.id}</span>
                <h3 className="text-lg font-black text-slate-900 mt-2">{order.user_name}</h3>
              </div>
              <div className="text-right">
                {order.payment_method === 'cod' ? (
                  <p className="text-green-600 font-black text-xl">₹{order.total_amount}</p>
                ) : null}
                <span className={`text-[10px] font-bold uppercase tracking-widest ${order.payment_method === 'cod' ? 'text-orange-600' : 'text-blue-600'}`}>
                    {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Paid Online'}
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex gap-3">
                <FaMapMarkerAlt className="text-slate-400 mt-1 flex-shrink-0" />
                <p className="text-sm font-medium text-slate-600 leading-relaxed">
                  {order.address}<br/>
                  {order.city} - {order.pincode}
                </p>
              </div>

              
              <div className="flex gap-3 pt-3 border-t border-slate-200 mt-2 items-center">
                 <FaPhone className="text-slate-400 flex-shrink-0" />
                 {order.address_phone || order.user_phone ? (
                    <a href={`tel:${order.address_phone || order.user_phone}`} className="text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors">
                       {order.address_phone || order.user_phone}
                    </a>
                 ) : <span className="text-sm font-bold text-slate-400">No Phone</span>}
              </div>
            </div>

            {activeTab === 'assigned' && (
              <div className="flex gap-3">
                {order.status !== 'out_for_delivery' ? (
                  <button 
                    onClick={() => handleStatusUpdate(order.id, 'out_for_delivery')}
                    className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-600/20 active:scale-95 transition-all text-sm"
                  >
                    Mark Out For Delivery
                  </button>
                ) : (
                  <button 
                    onClick={() => handleStatusUpdate(order.id, 'delivered')}
                    className="flex-1 bg-green-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-600/20 active:scale-95 transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <FaCheckCircle /> Mark as Delivered
                  </button>
                )}
              </div>
            )}
            
            {activeTab === 'history' && (
                <div className="flex items-center gap-2 text-green-600 font-bold text-sm bg-green-50 p-4 rounded-2xl border border-green-100 justify-center">
                    <FaCheckCircle /> Delivered on {new Date(order.delivered_at || order.updated_at || order.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
            )}
          </div>
        ))}
      </div>
      
      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
               <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaLeaf className="text-2xl" />
               </div>
               <h3 className="text-xl font-black text-slate-900">Secure Delivery</h3>
               <p className="text-sm text-slate-500 font-medium">Ask customer for the 6-digit code</p>
            </div>

            <div className="space-y-4">
              <input 
                type="number" 
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="• • • • • •"
                className="w-full text-center text-3xl font-black tracking-[0.5em] py-4 border-b-2 border-slate-200 focus:border-green-600 focus:outline-none transition-colors placeholder:tracking-normal placeholder:text-slate-200 text-slate-900"
                maxLength={6}
                autoFocus
              />
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setShowOtpModal(false)}
                  className="flex-1 py-4 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleOtpSubmit}
                  className="flex-1 bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-all"
                >
                  Verify
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryBoyDashboard;
