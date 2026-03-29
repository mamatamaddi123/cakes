import React, { useEffect } from "react";
import { FileText, Sparkles, ShieldCheck, ArrowLeft } from "lucide-react";

export default function TermsAndConditions() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFDFD] pt-4 pb-12">
      {/* 🏛️ Professional Header Section */}
      <header className="relative py-6 overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        
        <div className="max-w-4xl mx-auto px-4 md:px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] mb-2 border border-slate-100">
            <Sparkles size={12} className="text-pink-500" /> Legal Standards
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">
            Terms & <span className="text-pink-600 italic font-serif">Conditions</span>
          </h1>
        </div>
      </header>

      {/* 📖 Content Section */}
      <main className="max-w-4xl mx-auto px-4 md:px-6 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-12">
          <div className="prose prose-slate max-w-none text-slate-600 space-y-6">
            <div className="pb-6 border-b border-slate-50 mb-8">
              <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest mb-1">Cake Time Vizag &bull; Revised March 2026</p>
              <h2 className="text-xl font-bold text-slate-900">1. Welcome to Cake Time Vizag</h2>
              <p className="mt-3 text-sm leading-relaxed">
                By accessing or using our website, you agree to be bound by the following terms. 
                Cake Time Vizag is committed to delivering freshly baked happiness to your doorstep while maintaining the highest standards of service.
              </p>
            </div>

            <section className="space-y-3">
              <h3 className="text-lg font-bold text-slate-800">2. General</h3>
              <ul className="space-y-2 text-sm leading-relaxed">
                <li className="flex items-start gap-4">
                  <span className="text-pink-500 font-bold shrink-0">01</span>
                  <span>This website is operated by Cake Time Vizag.</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="text-pink-500 font-bold">02</span>
                  <span>By placing an order, you agree to provide accurate and complete information.</span>
                </li>
              </ul>
            </section>

            <section className="space-y-3 pt-4">
              <h3 className="text-lg font-bold text-slate-800">3. Products & Orders</h3>
              <ul className="space-y-2 text-sm leading-relaxed">
                <li className="flex items-start gap-4">
                  <span className="text-pink-500 font-bold shrink-0">01</span>
                  <span>All cakes and bakery items are subject to availability.</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="text-pink-500 font-bold">02</span>
                  <span>Images shown are for reference; actual product may slightly vary due to the handcrafted nature of our products.</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="text-pink-500 font-bold">03</span>
                  <span>We reserve the right to cancel or refuse any order at our discretion.</span>
                </li>
              </ul>
            </section>

            <section className="space-y-3 pt-4">
              <h3 className="text-lg font-bold text-slate-800">4. Pricing & Payment</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4 text-sm">
                  <span className="text-pink-500 font-bold">01</span>
                  <p>All prices are in INR (₹) and include applicable taxes. Prices may change without prior notice.</p>
                </div>
                <div className="flex items-start gap-4 text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <ShieldCheck size={18} className="text-slate-400 mt-0.5" />
                  <p>Payments are processed securely via **Razorpay**. We do NOT store your card or banking details.</p>
                </div>
              </div>
            </section>

            <section className="space-y-3 pt-4">
              <h3 className="text-lg font-bold text-slate-800">5. Delivery Dynamics</h3>
              <div className="flex items-start gap-4 text-sm">
                <span className="text-pink-500 font-bold">01</span>
                <p>Delivery times are estimates and may vary due to traffic, weather, or other conditions. Please ensure correct delivery address and contact details.</p>
              </div>
            </section>

            {/* 🛡️ Footer within page */}
            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 bg-pink-500 rounded-full" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase">Support Counsel</h4>
                  <p className="text-[10px] text-slate-400 font-medium tracking-wide">support@caketimevizag.com &bull; +91-XXXXXXXXXX</p>
                </div>
              </div>
              <button 
                onClick={() => window.history.back()}
                className="group flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-md active:scale-95"
              >
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                Return to Shop
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
