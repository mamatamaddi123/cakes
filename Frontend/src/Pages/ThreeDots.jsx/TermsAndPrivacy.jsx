import { useState, useEffect } from 'react';
import { Cake, Cookie, Wheat, Heart, ShieldCheck, Sparkles, Star, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TermsAndPrivacy() {
  const [activeTab, setActiveTab] = useState('terms');
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Editorial Header */}
      <header className="relative py-24 md:py-32 overflow-hidden border-b border-white bg-white">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-rose-50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom duration-1000">
             <div className="flex items-center gap-3">
                <div className="w-12 h-[1px] bg-rose-600"></div>
                <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Bakehouse Protocols</span>
                <div className="w-12 h-[1px] bg-rose-600"></div>
             </div>
             
             <h1 className="text-5xl md:text-8xl font-extralight text-slate-900 tracking-tighter leading-[0.9]">
               Integrity & <br />
               <span className="font-normal text-rose-600 italic">Trust</span>
             </h1>
             
             <p className="text-slate-500 font-light text-xl max-w-2xl leading-relaxed">
               Establishing the artisan standards and data security protocols for the Vasmi Cakes inner circle.
             </p>

             <div className="flex p-1.5 bg-[#FAF9F6] rounded-[2rem] border border-slate-100 mt-8">
               <button
                 onClick={() => setActiveTab('terms')}
                 className={`px-10 py-4 rounded-[1.5rem] text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
                   activeTab === 'terms' ? "bg-[#1B1E2B] text-white shadow-xl" : "text-slate-400 hover:text-slate-600"
                 }`}
               >
                 Service Standards
               </button>
               <button
                 onClick={() => setActiveTab('privacy')}
                 className={`px-10 py-4 rounded-[1.5rem] text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
                   activeTab === 'privacy' ? "bg-[#1B1E2B] text-white shadow-xl" : "text-slate-400 hover:text-slate-600"
                 }`}
               >
                 Privacy Shield
               </button>
             </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 max-w-5xl py-24">
        
        <div className="animate-in fade-in slide-in-from-bottom duration-1000">
          
          {activeTab === 'terms' ? (
            <div className="space-y-24">
               {/* Introduction Card */}
               <div className="bg-[#1B1E2B] rounded-[3rem] p-12 md:p-20 relative overflow-hidden group shadow-2xl">
                  <div className="absolute top-0 right-0 p-12 opacity-5 translate-x-1/2 -translate-y-1/2">
                     <Cake className="w-64 h-64 text-rose-600" />
                  </div>
                  <div className="relative z-10 space-y-8">
                     <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tighter max-w-xl leading-tight">
                       The Artisan <br />
                       <span className="font-normal text-rose-500 italic">Agreement</span>
                     </h2>
                     <p className="text-slate-400 text-lg font-light leading-relaxed max-w-2xl">
                       By commissioning our bakehouse, you enter into a partnership of craft. These standards ensure that every centerpiece we deliver meets the uncompromising expectations of our heritage.
                     </p>
                     <div className="flex items-center gap-4 pt-10 border-t border-white/10 w-fit">
                        <Sparkles className="w-5 h-5 text-rose-500" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Revision 4.1 &bull; Oct 2024</span>
                     </div>
                  </div>
               </div>

               {/* Sections */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-24">
                  <section className="space-y-8">
                     <div className="w-12 h-12 rounded-full border border-rose-100 flex items-center justify-center text-[10px] font-bold text-rose-600">01</div>
                     <h3 className="text-2xl font-normal text-slate-900 tracking-tight">Commissioning our Craft</h3>
                     <p className="text-slate-500 font-light leading-relaxed">
                       Engagement with our digital storefront and custom order systems implies a binding commitment to these Terms. Disagreement with these artisan standards requires secession from our custom services.
                     </p>
                  </section>

                  <section className="space-y-8">
                     <div className="w-12 h-12 rounded-full border border-rose-100 flex items-center justify-center text-[10px] font-bold text-rose-600">02</div>
                     <h3 className="text-2xl font-normal text-slate-900 tracking-tight">Ingredients Provenance</h3>
                     <p className="text-slate-500 font-light leading-relaxed">
                       Vasmi Cakes exclusively uses pesticide-free heritage grains and hormone-free dairy. We maintain absolute transparency regarding our suppliers and the chemical-free integrity of our kitchen.
                     </p>
                  </section>

                  <section className="space-y-8">
                     <div className="w-12 h-12 rounded-full border border-rose-100 flex items-center justify-center text-[10px] font-bold text-rose-600">03</div>
                     <h3 className="text-2xl font-normal text-slate-900 tracking-tight">Artisan Timelines</h3>
                     <p className="text-slate-500 font-light leading-relaxed">
                       Craft requires time. Our 48-hour fermentation and hand-decoration schedules are non-negotiable. We prioritize metabolic integrity and flavor depth over commercial velocity.
                     </p>
                  </section>

                  <section className="space-y-8">
                     <div className="w-12 h-12 rounded-full border border-rose-100 flex items-center justify-center text-[10px] font-bold text-rose-600">04</div>
                     <h3 className="text-2xl font-normal text-slate-900 tracking-tight">Fragile Logistics</h3>
                     <p className="text-slate-500 font-light leading-relaxed">
                       Our delivery network utilizes specialized shock-proof climate-controlled transport. We reject conventional plastic packaging in favor of compostable cellulose and recycled organic fibers.
                     </p>
                  </section>
               </div>

               {/* Responsibility Note */}
               <div className="py-24 border-y border-slate-200 flex flex-col items-center text-center space-y-8">
                  <div className="p-5 rounded-3xl bg-[#1B1E2B] text-white shadow-xl">
                     <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h3 className="text-3xl font-extralight text-slate-900 tracking-tight">Metabolic Responsibility</h3>
                  <p className="text-slate-400 font-light text-base max-w-xl italic leading-relaxed">
                    "While our heritage baking processes maximize nutritional density, our products are a part of a balanced lifestyle. We encourage mindful consumption of all delicacies."
                  </p>
               </div>
            </div>
          ) : (
            <div className="space-y-24">
               {/* Privacy Header Card */}
               <div className="bg-white rounded-[3rem] p-12 md:p-20 relative overflow-hidden group border border-slate-100 shadow-2xl shadow-slate-200/50">
                  <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-rose-600/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
                  <div className="relative z-10 space-y-8">
                     <div className="flex items-center gap-3">
                        <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Privacy Shield</span>
                     </div>
                     <h2 className="text-4xl md:text-5xl font-extralight text-slate-900 tracking-tighter leading-tight">
                       Identity & <br />
                       <span className="font-normal text-rose-600 italic">Data Sovereignty</span>
                     </h2>
                     <p className="text-slate-500 text-lg font-light leading-relaxed max-w-2xl">
                       Your digital identity is as sacred as our heritage starter. We operate an ultra-secure data model where your privacy is an ingredient, not an afterthought.
                     </p>
                  </div>
               </div>

               {/* Data Principles */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="p-12 rounded-[2.5rem] bg-white border border-slate-100 hover:border-rose-100 transition-colors group shadow-sm">
                     <div className="w-14 h-14 rounded-2xl bg-[#FAF9F6] flex items-center justify-center mb-10 group-hover:bg-rose-600 group-hover:text-white transition-all duration-500 text-rose-600">
                        <Heart className="w-6 h-6" />
                     </div>
                     <h4 className="text-xl font-normal text-slate-900 mb-4 tracking-tight">Sacred Collection</h4>
                     <p className="text-slate-500 font-light text-sm leading-relaxed mb-6">
                        We only record data you explicitly provide: delivery coordinates for your cakes, identity signatures, and flavor preferences.
                     </p>
                     <ul className="space-y-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        <li className="flex items-center gap-3">
                           <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> Bakehouse Membership
                        </li>
                        <li className="flex items-center gap-3">
                           <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> End-to-End Encrypted Payments
                        </li>
                     </ul>
                  </div>

                  <div className="p-12 rounded-[2.5rem] bg-white border border-slate-100 hover:border-rose-100 transition-colors group shadow-sm">
                     <div className="w-14 h-14 rounded-2xl bg-[#FAF9F6] flex items-center justify-center mb-10 group-hover:bg-rose-600 group-hover:text-white transition-all duration-500 text-rose-600">
                        <Star className="w-6 h-6" />
                     </div>
                     <h4 className="text-xl font-normal text-slate-900 mb-4 tracking-tight">Artisan Insights</h4>
                     <p className="text-slate-500 font-light text-sm leading-relaxed mb-6">
                        Systemic interaction data is used exclusively to optimize our baking schedules and seasonal flavor releases. We never sell your cravings.
                     </p>
                     <ul className="space-y-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        <li className="flex items-center gap-3">
                           <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> Anonymous Boutique Traffic
                        </li>
                        <li className="flex items-center gap-3">
                           <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div> Seasonal Demand Forecasting
                        </li>
                     </ul>
                  </div>
               </div>

               {/* Member Rights */}
               <div className="space-y-12">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
                     <h3 className="text-3xl font-normal text-slate-900 tracking-tight">Your Artisan Rights</h3>
                     <span className="text-[10px] font-bold text-rose-600 uppercase tracking-widest">Premium Global Compliance</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                     {[
                       { title: "Direct Access", desc: "Request a full audit of your personal taste profile." },
                       { title: "The Right to Forget", desc: "Permanent deletion of your order history." },
                       { title: "Flavor Portability", desc: "Export your reviews and preferences." },
                       { title: "Boutique Privacy", desc: "Zero third-party monetization. Ever." },
                       { title: "Vault Protection", desc: "256-bit binary encryption for all credentials." },
                       { title: "Communication Pause", desc: "Opt-out of our secret journal instantly." }
                     ].map((right, i) => (
                       <div key={i} className="space-y-4 p-8 bg-white border border-slate-100 rounded-[2rem] hover:border-rose-100 transition-colors">
                          <h5 className="text-[11px] font-bold text-slate-900 uppercase tracking-widest">{right.title}</h5>
                          <p className="text-xs text-slate-400 font-light leading-relaxed">{right.desc}</p>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          )}

          {/* Contact Information */}
          <div className="mt-48 pt-24 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-16">
             <div className="space-y-4 text-center md:text-left">
                <p className="text-[10px] font-bold text-rose-600 uppercase tracking-[0.4em]">Artisan Counsel</p>
                <h3 className="text-4xl font-extralight text-slate-900 tracking-tighter">Inquire About <br /><span className="font-normal italic">Integrity</span></h3>
             </div>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 w-full md:w-auto text-center md:text-left">
                <div className="space-y-2">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Ethics Officer</p>
                   <p className="text-lg font-light text-slate-600">integrity@vasmicakes.com</p>
                </div>
                <div className="space-y-2">
                   <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Vault Location</p>
                   <p className="text-lg font-light text-slate-600 tracking-tight underline underline-offset-4 decoration-rose-100">12/B Heritage Orchard, Hubli</p>
                </div>
             </div>
          </div>
        </div>
      </main>

      {/* Subtle Bottom Accent */}
      <div className="py-24 flex flex-col items-center gap-6 opacity-30">
         <div className="w-px h-32 bg-gradient-to-b from-rose-600 to-transparent"></div>
         <span className="text-[9px] font-bold uppercase tracking-[1.5em] ml-3 text-slate-900">Sweet Security</span>
      </div>
    </div>
  );
}
