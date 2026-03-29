import React from "react";
import { Check, ArrowRight, Star } from "lucide-react";

const Choose = () => {
  const features = [
    {
      title: "Mastering our craft",
      desc: "Our bakers spend years perfecting heritage recipes passed down through generations.",
    },
    {
      title: "The secret is in the ingredients",
      desc: "We use only organic flour, hormone-free dairy, and locally sourced seasonal fruits.",
    },
    {
      title: "Baked fresh daily",
      desc: "Everything you see was baked just hours ago. We never sell day-old products.",
    }
  ];

  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left Content */}
          <div className="space-y-10 animate-in fade-in slide-in-from-left duration-1000">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-[1px] bg-rose-600"></div>
                <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Our Philosophy</span>
              </div>
              <h2 className="text-5xl md:text-6xl font-extralight text-slate-900 tracking-tighter leading-[0.95]">
                Baking with <span className="font-normal text-rose-600 italic leading-normal">heart</span>, <br />
                heritage, and a whole <br />
                lot of love.
              </h2>
              <p className="text-slate-500 text-lg font-light leading-relaxed max-w-xl">
                We believe that the best bread comes from patience and precision. Our sourdough process takes 48 hours from starter to oven, ensuring a depth of flavor that can't be rushed.
              </p>
            </div>

            <div className="space-y-8">
              {features.map((feature, i) => (
                <div key={i} className="flex gap-6 group">
                  <div className="flex-shrink-0 w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-all duration-500">
                    <Check className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-medium text-slate-900 tracking-tight">{feature.title}</h3>
                    <p className="text-slate-500 font-light leading-relaxed text-sm md:text-base max-w-md">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="group flex items-center gap-4 bg-slate-900 text-white px-10 py-5 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-rose-600 transition-all duration-500 shadow-2xl shadow-slate-900/10 active:scale-95">
              Discover Our Story
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
            </button>
          </div>

          {/* Right Content - Overlapping Images */}
          <div className="relative animate-in fade-in slide-in-from-right duration-1000">
            <div className="relative z-10 w-[85%] rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white">
              <img 
                src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=1200&auto=format&fit=crop" 
                alt="Baker at work" 
                className="w-full aspect-[4/5] object-cover transition-transform duration-[10s] hover:scale-110"
              />
            </div>
            
            <div className="absolute -bottom-12 -right-4 md:right-0 w-[60%] rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white z-20">
              <img 
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop" 
                alt="Fresh Bread" 
                className="w-full aspect-square object-cover transition-transform duration-[10s] hover:scale-110"
              />
            </div>

            {/* Floating Experience Badge */}
            <div className="absolute top-12 -right-4 bg-rose-600 text-white p-8 rounded-[2.5rem] shadow-2xl z-30 transform hover:scale-110 transition-transform duration-500 cursor-default">
              <div className="text-center space-y-1">
                <p className="text-4xl font-bold tracking-tighter">25+</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">Years of <br /> Mastery</p>
              </div>
            </div>

            {/* Decorative Sparkles */}
            <div className="absolute -top-10 left-10 w-20 h-20 bg-rose-50 rounded-full blur-3xl opacity-60"></div>
            <div className="absolute -bottom-10 right-10 w-32 h-32 bg-orange-50 rounded-full blur-3xl opacity-60"></div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Choose;
