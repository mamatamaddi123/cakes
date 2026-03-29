import { API_BASE_URL } from "../../config";
import React, { useState, useEffect } from "react";
import {
  Plus,
  Eye,
  Search,
  Filter,
  Package,
  Calendar,
  User,
  DollarSign,
  X,
  Printer,
} from "lucide-react";
import { toast } from 'react-toastify';

const API_BASE = `${API_BASE_URL}/api/adminorder`; // Your backend base URL

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [orderTypeFilter, setOrderTypeFilter] = useState("online");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [companyDetails, setCompanyDetails] = useState({ name: "Buddhastuti", website: "www.buddhastuti.com" });
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [assigningLoading, setAssigningLoading] = useState(false);

  // Fetch all orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/orders`);
      if (!response.ok) throw new Error("Failed to fetch orders");
      const data = await response.json();
      setOrders(data.orders || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryBoys = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/delivery-boys/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      const data = await response.json();
      if (data.success) setDeliveryBoys(data.deliveryBoys);
    } catch (err) {
      console.error("Failed to fetch delivery boys");
    }
  };

  // Fetch order details by ID
  const fetchOrderDetails = async (orderId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}`);
      if (!response.ok) throw new Error("Failed to fetch order details");
      const data = await response.json();
      setSelectedOrder({ ...data.order, items: data.items });
      setShowOrderDetails(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Update order status
  // Update order status
  const handleUpdateStatus = async (orderId, newStatus) => {
    // Removed confirmation as per user request
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to update order status");
      }
      toast.success("Order status updated");
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      toast.error(`Error updating order status: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignBoy = async (orderId, boyId) => {
    if (!boyId) return;
    setAssigningLoading(true);
    try {
      const response = await fetch(`${API_BASE}/orders/${orderId}/assign`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`
        },
        body: JSON.stringify({ deliveryBoyId: boyId }),
      });
      const data = await response.json();
      if (data.success) {
        alert("Delivery boy assigned successfully");
        fetchOrders();
        fetchOrderDetails(orderId);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      alert("Failed to assign: " + err.message);
    } finally {
      setAssigningLoading(false);
    }
  };

  const fetchCompanyDetails = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/settings`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.settings) {
             setCompanyDetails({
                 name: data.settings.company_name || "Buddhastuti",
                 website: data.settings.email || "www.buddhastuti.com" // Using email or phone as website/contact field if website isn't there
             });
        }
      }
    } catch (err) {
      console.log("Using default company details");
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchDeliveryBoys();
    fetchCompanyDetails();
  }, []);

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const userIdStr = order.user_id?.toString() ?? "";
    const orderIdStr = order.id?.toString() ?? "";
    const userName = order.user_name?.toLowerCase() ?? "";
    const matchesSearch = userIdStr.includes(searchTerm) || orderIdStr.includes(searchTerm) || userName.includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    let matchesType = true;
    if (orderTypeFilter === "online") {
       matchesType = !order.order_type || order.order_type === 'online';
    } else if (orderTypeFilter === "store") {
       matchesType = order.order_type === 'store';
    }

    return matchesSearch && matchesStatus && matchesType;
  });

  const printThermalInvoice = () => {
    if (!selectedOrder) return;
    
    const printWindow = window.open('', '', 'width=400,height=600');
    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice #${selectedOrder.id}</title>
          <style>
            body { font-family: 'Courier New', monospace; width: 380px; padding: 10px; font-size: 12px; color: #000; }
            .header { text-align: center; margin-bottom: 10px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
            .title { font-size: 16px; font-weight: bold; text-transform: uppercase; }
            .subtitle { font-size: 10px; margin-top: 5px; }
            .section { margin-bottom: 10px; }
            .label { font-weight: bold; font-size: 10px; text-transform: uppercase; }
            .row { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .item-name { flex: 1; margin-right: 5px; }
            .divider { border-bottom: 1px dashed #000; margin: 10px 0; }
            .total-row { font-weight: bold; font-size: 14px; margin-top: 5px; text-align: right; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; padding-top: 10px; border-top: 1px dashed #000; }
            @media print {
              @page { margin: 0; size: 80mm; }
              body { width: 100%; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">${companyDetails.name}</div>
            <div class="subtitle">Order #${selectedOrder.id}</div>
            <div class="subtitle">${new Date(selectedOrder.created_at).toLocaleString()}</div>
          </div>
          
          <div class="section">
            <div class="label">Customer</div>
            <div>${selectedOrder.user_name}</div>
            <div>${selectedOrder.address_phone || ""}</div>
            <div>${selectedOrder.address || ""}</div>
          </div>

          <div class="divider"></div>
          
          <div class="section">
            <div class="row" style="font-weight:bold; border-bottom:1px solid #000; padding-bottom:2px;">
              <span class="item-name">Item Description</span>
              <span style="width:30px; text-align:center;">Qty</span>
              <span style="width:60px; text-align:right;">Price</span>
            </div>
            ${selectedOrder.items?.map(item => `
              <div class="row">
                <span class="item-name">${item.product_name}</span>
                <span style="width:30px; text-align:center;">${item.quantity}</span>
                <span style="width:60px; text-align:right;">${item.price}</span>
              </div>
            `).join('')}
          </div>

          <div class="divider"></div>
          
          <div class="section">
            ${selectedOrder.shipping_amount > 0 ? `
            <div class="row">
              <span>Shipping:</span>
              <span>₹${selectedOrder.shipping_amount}</span>
            </div>` : ''}
            
            ${selectedOrder.delivery_charge > 0 ? `
            <div class="row">
              <span>Delivery Charge:</span>
              <span>₹${selectedOrder.delivery_charge}</span>
            </div>` : ''}
            
            ${selectedOrder.tax_amount > 0 ? `
            <div class="row">
              <span>Tax:</span>
              <span>₹${selectedOrder.tax_amount}</span>
            </div>` : ''}
            
            <div class="row total-row">
              <span>TOTAL AMT:</span>
              <span>₹${selectedOrder.total_amount}</span>
            </div>
          </div>
          
          <div class="section">
            <div class="row">
              <span>Payment:</span>
              <span style="text-transform:uppercase;">${selectedOrder.payment_method}</span>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for shopping with us!</p>
            <p>${companyDetails.website}</p>
          </div>
          
          <div style="text-align:center; margin-top:20px;">
              <button onclick="window.print()" style="padding:10px 20px; cursor:pointer;">PRINT</button>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
  };

  // Order Details Modal component
  const OrderDetailsModal = () => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[32px] p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
        <div className="absolute right-6 top-6 flex items-center gap-2">
          <button 
            onClick={printThermalInvoice}
            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all"
            title="Print Thermal Invoice"
          >
            <Printer size={20} />
          </button>
          <button onClick={() => setShowOrderDetails(false)} className="text-slate-400 hover:text-slate-600 p-2">
            <X size={24} />
          </button>
        </div>
        
        <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
          Order Details <span className="text-green-600 font-mono">#{selectedOrder?.id}</span>
        </h3>

        {selectedOrder && (
          <div className="space-y-8 pb-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Customer Info</h4>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <p className="font-bold text-slate-900">{selectedOrder.user_name}</p>
                  <p className="text-sm text-slate-500">{selectedOrder.user_email}</p>
                  <p className="text-sm text-slate-500 font-medium mt-1">{selectedOrder.address_phone || "No phone"}</p>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Shipping Details</h4>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {selectedOrder.address_name || selectedOrder.user_name}<br/>
                    {selectedOrder.address}<br/>
                    {selectedOrder.city}, {selectedOrder.pincode}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Order Status</h4>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <p className="text-[10px] text-slate-400 font-black uppercase mb-2">Update Status</p>
                    <div className="relative">
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => handleUpdateStatus(selectedOrder.id, e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm font-bold shadow-sm appearance-none outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="ready_to_ship">Ready to Ship</option>
                        <option value="shipped">Shipped</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="returned">Returned</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <Filter size={16} />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 border-l border-slate-200 pl-6">
                    <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Payment Information</p>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full ${selectedOrder.payment_status === 'Success' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                      <p className="text-sm font-black text-slate-900">{selectedOrder.payment_method?.toUpperCase().replace('_', ' ')}</p>
                    </div>
                    <p className="text-xs font-medium text-slate-500">
                      Payment Status: <span className={selectedOrder.payment_status === 'Success' ? 'text-green-600' : 'text-orange-600'}>{selectedOrder.payment_status || "PENDING"}</span>
                    </p>
                  </div>
                </div>
            </div>

            {selectedOrder.order_type !== 'store' && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Logistics & Delivery</h4>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-3xl border border-green-100 flex flex-col md:flex-row items-center gap-6">
                  <div className="flex-1 w-full">
                    <p className="text-[10px] text-green-700 font-black uppercase mb-2 flex items-center gap-2">
                       Assign Delivery Partner
                    </p>
                    <div className="relative">
                      <select
                        value={selectedOrder.delivery_boy_id || ""}
                        onChange={(e) => handleAssignBoy(selectedOrder.id, e.target.value)}
                        disabled={assigningLoading || (selectedOrder.status !== 'ready_to_ship' && selectedOrder.status !== 'assigned' && selectedOrder.status !== 'shipped' && selectedOrder.status !== 'out_for_delivery' && selectedOrder.status !== 'delivered')}
                        className={`w-full bg-white border border-green-200 rounded-2xl p-4 pr-10 text-sm font-bold outline-none focus:ring-2 focus:ring-green-500/20 transition-all appearance-none ${
                          (selectedOrder.status !== 'ready_to_ship' && selectedOrder.status !== 'assigned' && selectedOrder.status !== 'shipped' && selectedOrder.status !== 'out_for_delivery' && selectedOrder.status !== 'delivered')
                            ? 'opacity-50 cursor-not-allowed text-slate-400' 
                            : 'cursor-pointer text-slate-700 hover:border-green-300'
                        }`}
                      >
                        <option value="">Select Delivery Partner...</option>
                        {deliveryBoys.map(boy => (
                          <option key={boy.id} value={boy.id}>{boy.name} ({boy.phone || 'No phone'})</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-green-600">
                        <User size={16} />
                      </div>
                    </div>
                    {(selectedOrder.status !== 'ready_to_ship' && selectedOrder.status !== 'assigned' && selectedOrder.status !== 'shipped' && selectedOrder.status !== 'out_for_delivery' && selectedOrder.status !== 'delivered') && (
                       <p className="text-[10px] text-red-500 font-bold mt-2 flex items-center gap-1">
                         * Update status to "Ready to Ship" to enable assignment
                       </p>
                    )}
                  </div>
                  
                  {selectedOrder.delivery_boy_name ? (
                    <div className="w-full md:w-auto md:text-right border-t md:border-t-0 md:border-l border-green-200/50 pt-4 md:pt-0 md:pl-6">
                      <p className="text-[10px] text-green-600 font-black uppercase mb-1">Assigned Partner</p>
                      <div className="flex items-center gap-3 md:justify-end">
                        <div className="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center text-green-700">
                          <User size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{selectedOrder.delivery_boy_name}</p>
                          <p className="text-xs font-medium text-slate-500">ID: #{selectedOrder.delivery_boy_id}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full md:w-auto text-center md:text-right text-slate-400 text-xs font-medium italic px-4">
                      No delivery partner assigned yet
                    </div>
                  )}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1 mb-4">Order Items</h4>
              <div className="space-y-3">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      {(() => {
                        let imageUrl = null;
                        try {
                          const parsed = typeof item.product_images === 'string' && item.product_images.startsWith('[')
                            ? JSON.parse(item.product_images) 
                            : item.product_images;
                            
                          const rawImage = Array.isArray(parsed) ? parsed[0] : parsed;
                          
                          if (rawImage) {
                            imageUrl = rawImage.startsWith('http') 
                              ? rawImage 
                              : `${API_BASE_URL}/uploads/products/${rawImage}`;
                          }
                        } catch (e) {
                          // Fallback for simple string
                           if (typeof item.product_images === 'string') {
                              imageUrl = item.product_images.startsWith('http') 
                                ? item.product_images 
                                : `${API_BASE_URL}/uploads/products/${item.product_images}`;
                           }
                        }

                        return imageUrl ? (
                          <img
                            src={imageUrl}
                            className="w-14 h-14 object-cover rounded-xl shadow-sm border border-slate-100"
                            alt={item.product_name}
                            onError={(e) => { e.target.src = "https://placehold.co/100x100?text=No+Image"; }}
                          />
                        ) : (
                          <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center text-slate-300 border border-slate-200">
                            <Package size={20} />
                          </div>
                        );
                      })()}
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{item.product_name}</p>
                        <p className="text-xs text-slate-400 font-medium font-mono">QTY: {item.quantity} x ₹{item.price}</p>
                      </div>
                    </div>
                    <p className="font-bold text-slate-900">₹{ (parseFloat(item.price) * parseInt(item.quantity)).toFixed(2) }</p>
                  </div>
                ))}
              </div>
            </div>

            
          </div>
        )}
      </div>
    </div>
  );

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    active: orders.filter((o) => ["active", "assigned", "out_for_delivery", "processing", "ready_to_ship", "shipped"].includes(o.status)).length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    revenue: orders.reduce((total, order) => total + (parseFloat(order.total_amount) || 0), 0),
  };

  return (
    <div className="p-2 bg-white min-h-screen">
      
   

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[
          { label: "Total Orders", val: stats.total, icon: <Package/>, color: "bg-blue-600" },
          { label: "Pending", val: stats.pending, icon: <Calendar/>, color: "bg-orange-500" },
          { label: "Delivered", val: stats.delivered, icon: <User/>, color: "bg-green-600" },
          { label: "Total Revenue", val: `₹${stats.revenue.toLocaleString()}`, icon: <DollarSign/>, color: "bg-purple-600" }
        ].map((item, i) => (
          <div key={i} className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 flex items-center gap-5">
            <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center text-white shadow-lg`}>
              {item.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
              <h3 className="text-xl font-black text-slate-900 mt-1">{item.val}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded-3xl border border-slate-100 mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-5 py-4 bg-slate-50 rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-slate-200 transition-all"
          />
        </div>
        <select
          value={orderTypeFilter}
          onChange={(e) => setOrderTypeFilter(e.target.value)}
          className="px-6 py-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-600 outline-none border-none"
        >
          <option value="all">All Types</option>
          <option value="online">Online Orders</option>
          <option value="store">Store Orders</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-6 py-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-600 outline-none border-none"
        >
          <option value="all">All Statuses</option>
          {['pending', 'confirmed', 'processing', 'ready_to_ship', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-50">
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Ref</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-8 py-6 font-mono font-bold text-slate-900 text-sm">#{order.id}</td>
                <td className="px-8 py-6">
                  <p className="text-sm font-black text-slate-900">{order.user_name}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(order.created_at).toLocaleDateString()}</p>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {order.status?.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-8 py-6 font-black text-slate-900 text-sm">₹{parseFloat(order.total_amount).toFixed(2)}</td>
                <td className="px-8 py-6 text-right">
                  <button onClick={() => fetchOrderDetails(order.id)} className="p-3 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-2xl transition-all">
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showOrderDetails && <OrderDetailsModal />}
    </div>
  );
};

export default Orders;
