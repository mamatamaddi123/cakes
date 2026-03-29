import React from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  XCircle,
  Bell,
  Home,
  ShoppingBag,
  CreditCard,
  ArrowLeft,
  IndianRupee,
  Leaf,
  Sprout,
  Package,
  Phone,
  Mail,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Truck,
  MapPin
} from "lucide-react";

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const orderStatus = location.state || {
    status: "failed",
    message: "Unknown error occurred",
  };

  const totals = orderStatus.totals || {};
  const address = orderStatus.address || {};

  const steps = [
    { id: 1, name: "Login", icon: CheckCircle2, completed: true },
    { id: 2, name: "Address", icon: CheckCircle2, completed: true },
    { id: 3, name: "Order", icon: CheckCircle2, completed: true },
    { id: 4, name: "Payment", icon: CheckCircle2, completed: true },
    { id: 5, name: "Done", icon: CheckCircle, completed: true },
  ];

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Progress Bar */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="relative flex justify-between">
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 -translate-y-1/2 -z-10"></div>
            {steps.map((step) => (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border ${
                  step.completed ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-400"
                }`}>
                  <step.icon className="w-4 h-4" />
                </div>
                <span className="mt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-900">
                  {step.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-3xl mx-auto text-center space-y-10">
          {/* Main Success Message */}
          <div className="space-y-6">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto border shadow-sm ${
              orderStatus.status === "success" ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100"
            }`}>
              {orderStatus.status === "success" ? (
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              ) : (
                <XCircle className="w-10 h-10 text-red-500" />
              )}
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tight">
                {orderStatus.status === "success" ? "Order Confirmed!" : "Problem with Order"}
              </h1>
              <p className="text-slate-500 font-medium text-base max-w-md mx-auto">
                {orderStatus.message || (orderStatus.status === "success" ? "Thank you for your purchase. Your order is being processed." : "Something went wrong during checkout. Please try again.")}
              </p>
            </div>
          </div>

          {/* Details Card */}
          {orderStatus.status === "success" && (
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
                 <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                   <Package className="w-5 h-5 text-slate-700" />
                   <h3 className="text-sm font-semibold tracking-tight">Order Details</h3>
                 </div>
                 <div className="space-y-4">
                   <div>
                     <p className="text-xs font-medium text-slate-500 mb-1">Transaction ID</p>
                     <p className="text-sm font-semibold text-slate-900">#{orderStatus.orderId || Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                   </div>
                   <div>
                     <p className="text-xs font-medium text-slate-500 mb-1">Amount Paid</p>
                     <p className="text-xl font-bold text-slate-900">₹{totals.finalTotal ? totals.finalTotal.toFixed(2) : "0.00"}</p>
                   </div>
                 </div>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
                 <div className="flex items-center gap-2 text-slate-900 border-b border-slate-100 pb-3">
                   <MapPin className="w-5 h-5 text-slate-700" />
                   <h3 className="text-sm font-semibold tracking-tight">Delivery Address</h3>
                 </div>
                 <div className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{address.full_name || address.name}</p>
                      <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                         {address.address}<br/>{address.city}
                      </p>
                    </div>
                    <div className="pt-2">
                       <div className="flex items-center gap-2 text-slate-600 bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg inline-flex">
                         <Truck className="w-4 h-4" />
                         <span className="text-xs font-medium">ETA: 3-5 Days</span>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* Action Area */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
             <Link
               to="/order-tracking"
               className="w-full sm:w-auto px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-sm transition-colors text-sm"
             >
               Track your Order
             </Link>
             <Link
               to="/"
               className="w-full sm:w-auto px-8 py-3 bg-white hover:bg-slate-50 text-slate-900 font-semibold rounded-lg border border-slate-200 shadow-sm transition-colors text-sm"
             >
               Continue Shopping
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
