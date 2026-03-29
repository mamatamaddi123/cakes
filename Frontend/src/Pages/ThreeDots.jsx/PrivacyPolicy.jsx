import React, { useEffect } from "react";
import { ShieldCheck, Sparkles, Heart, ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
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
            <ShieldCheck size={12} className="text-pink-500" /> Data Protection
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">
            Privacy <span className="text-pink-600 italic font-serif">Policy</span>
          </h1>
        </div>
      </header>

      {/* 📖 Content Section */}
      <main className="max-w-4xl mx-auto px-4 md:px-6 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-12">
          <div className="prose prose-slate max-w-none text-slate-600 space-y-10">
            <div className="pb-6 border-b border-slate-50 mb-8">
              <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest mb-1">Cake Time Vizag &bull; Safety Protocols</p>
              <h2 className="text-xl font-bold text-slate-900">1. Our Commitment</h2>
              <p className="mt-3 text-sm leading-relaxed">
                At Cake Time Vizag, we value your privacy. Your digital identity is as sacred as our heritage starter. 
                We operate a secure data model where your privacy is an ingredient, not an afterthought.
              </p>
            </div>

            <section className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">01</span>
                Information Collection
              </h3>
              <div className="ml-4 md:ml-9 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Identity Data</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">Name, phone number, and email address for order processing.</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-900 mb-1">Logistics</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">Delivery coordinates for ensuring your cake reaches your doorstep.</p>
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">02</span>
                Data Usage
              </h3>
              <ul className="ml-4 md:ml-9 space-y-3 text-sm leading-relaxed">
                <li className="flex items-start gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-2 shrink-0" />
                  <p>Processing and fulfilling your artisan bakehouse orders.</p>
                </li>
                <li className="flex items-start gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-2 shrink-0" />
                  <p>Informing you about seasonal flavor releases and exclusive offers.</p>
                </li>
              </ul>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">03</span>
                Security Architecture
              </h3>
              <div className="ml-4 md:ml-9 p-6 bg-slate-900 text-white rounded-2xl shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10">
                   <ShieldCheck size={64} />
                </div>
                <div className="relative z-10">
                   <h4 className="text-sm font-bold mb-2 flex items-center gap-2">
                     <Sparkles size={14} className="text-pink-500" />
                     Payment Sovereignty
                   </h4>
                   <p className="text-xs text-slate-300 leading-relaxed font-light">
                     All transactions are encrypted and processed via **Razorpay**. We never store your banking footprints in our vault.
                   </p>
                </div>
              </div>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold shrink-0">04</span>
                Third-Party Integrity
              </h3>
              <p className="ml-4 md:ml-9 text-sm text-slate-600 leading-relaxed">
                We **never sell your data**. Information is shared only with logistics partners and secure payment gateways necessary for our craft.
              </p>
            </section>

            {/* 🛡️ Footer within page */}
            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 bg-pink-500 rounded-full" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase">Privacy Counsel</h4>
                  <p className="text-[10px] text-slate-400 font-medium tracking-wide">support@caketimevizag.com</p>
                </div>
              </div>
              <button 
                onClick={() => window.history.back()}
                className="group flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-md"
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
