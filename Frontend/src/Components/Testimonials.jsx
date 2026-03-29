import React from "react";
import { Quote, Star } from "lucide-react";

const Testimonials = () => {
  return (
    <section className="py-24 bg-[#1B1E2B] overflow-hidden">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left Content - Quote */}
          <div className="space-y-10 animate-in fade-in slide-in-from-left duration-1000">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">Testimonials</span>
              </div>
              
              <div className="relative">
                <Quote className="absolute -top-10 -left-10 w-24 h-24 text-white/5" />
                <h2 className="text-4xl md:text-6xl font-extralight text-white tracking-tighter leading-[1.05]">
                  Hear what our <span className="font-normal text-rose-500 italic">customers</span> <br />
                  really say.
                </h2>
              </div>
              
              <div className="space-y-6">
                <p className="text-white/80 text-xl font-light leading-relaxed italic">
                  "The Sourdough Rituals here are transformative. Every loaf feels like a heritage blessing, and the custom cakes are true masterpieces of flavor and structural artistry. It's the only bakehouse my family trusts for our milestone celebrations."
                </p>
                
                <div className="flex items-center gap-6">
                  <div className="space-y-1 border-r border-white/10 pr-6">
                    <p className="text-white text-lg font-medium tracking-tight">Victoria St. James</p>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Heritage Pastry Aficionado</p>
                  </div>
                  <div className="flex items-center gap-1 text-rose-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 pt-10 border-t border-white/10">
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white tracking-tighter">18k+</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none">Global Enthusiasts</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white tracking-tighter">140+</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none">Bakehouse Protocols</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white tracking-tighter">4.9/5</p>
                <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest leading-none">Craft Excellence Score</p>
              </div>
            </div>
          </div>

          {/* Right Content - Portrait */}
          <div className="relative animate-in fade-in slide-in-from-right duration-1000">
            <div className="relative rounded-[4rem] overflow-hidden shadow-2xl group">
               <img 
                 src="https://images.unsplash.com/photo-1581333100576-b73bbe92c19a?q=80&w=1200&auto=format&fit=crop" 
                 alt="Customer Portrait" 
                 className="w-full h-full object-cover transition-transform duration-[10s] group-hover:scale-110"
               />
               <div className="absolute inset-x-8 bottom-8 bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-[2.5rem] flex items-center justify-between">
                 <div className="space-y-1">
                    <p className="text-white font-medium">Baking secrets revealed</p>
                    <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">In our latest newsletter</p>
                 </div>
                 <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <Star className="w-6 h-6 fill-current" />
                 </div>
               </div>
            </div>
            
            {/* Background Texture/Elements */}
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-rose-600/10 rounded-full blur-[100px]"></div>
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-rose-600/10 rounded-full blur-[80px]"></div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Testimonials;
