import React, { useEffect } from "react";
import { RotateCcw, Sparkles, Phone, Mail, ArrowLeft } from "lucide-react";

export default function RefundPolicy() {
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
            <RotateCcw size={12} className="text-pink-500" /> Refund & Cancellation
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight">
             Satisfaction <span className="text-pink-600 italic font-serif">Assurance</span>
          </h1>
        </div>
      </header>

      {/* 📖 Content Section */}
      <main className="max-w-4xl mx-auto px-4 md:px-6 mt-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 md:p-12">
          <div className="prose prose-slate max-w-none text-slate-600 space-y-10">
            <div className="pb-6 border-b border-slate-50 mb-8">
              <p className="text-[10px] font-bold text-pink-500 uppercase tracking-widest mb-1">Cake Time Vizag &bull; Quality Control</p>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">1. Mutual Trust Policy</h2>
              <p className="mt-3 text-sm leading-relaxed">
                We take immense pride in our artisan baking. If something isn't right, we're here to help resolve it with the same care we put into our cakes.
              </p>
            </div>

            <section className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">01</span>
                Order Cancellation
              </h3>
              <ul className="ml-4 md:ml-9 space-y-3 text-sm leading-relaxed">
                <li className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-2 shrink-0" />
                  <p>Orders can be cancelled up to **2 hours before the scheduled delivery time**.</p>
                </li>
                <li className="flex items-start gap-4 p-4 bg-rose-50/20 rounded-xl border border-rose-100/50">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 shrink-0" />
                  <p className="text-rose-900 font-medium">Customized cakes cannot be cancelled once bakehouse preparation begins.</p>
                </li>
              </ul>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">02</span>
                Refund Eligibility
              </h3>
              <p className="ml-4 md:ml-9 text-sm text-slate-500 italic">Refunds are applicable only in cases of:</p>
              <div className="ml-4 md:ml-9 grid grid-cols-1 md:grid-cols-3 gap-3">
                {['Wrong product delivered', 'Damaged product during transit', 'Non-delivery of order'].map((item, i) => (
                  <div key={i} className="p-3 border border-slate-100 rounded-xl bg-white text-xs font-semibold text-slate-600 flex items-center gap-3 group hover:border-pink-200 transition-colors duration-300">
                    <Sparkles className="w-3 h-3 text-pink-500" />
                    {item}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">03</span>
                Non-Refundable Cases
              </h3>
              <div className="ml-4 md:ml-9 p-5 bg-slate-900 text-white rounded-2xl shadow-lg relative overflow-hidden group">
                <ul className="relative z-10 space-y-3 text-xs font-light text-slate-300">
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-pink-500 mt-1.5 shrink-0" />
                    <p>Individual taste preference issues (subjective flavor depth).</p>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-pink-500 mt-1.5 shrink-0" />
                    <p>Minor artisan design variations from reference imagery.</p>
                  </li>
                </ul>
              </div>
            </section>

            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <span className="text-pink-500 font-bold">04</span>
                Resolution Process
              </h3>
              <p className="ml-4 md:ml-9 text-sm text-slate-600 leading-relaxed">
                Refunds will be processed within **5–7 business days** via the original payment method. 
                In some cases, we may offer a kitchen replacement instead of a refund.
              </p>
            </section>

            {/* 🛡️ Footer within page */}
            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-1 h-8 bg-pink-500 rounded-full" />
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Assistance Officer</h4>
                  <p className="text-[10px] text-slate-400 font-medium tracking-wide">+91-XXXXXXXXXX &bull; support@caketimevizag.com</p>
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
