import React from "react";
import { Instagram } from "lucide-react";

const InstagramGallery = () => {
  const photos = [
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1544650558-e16810307cad?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1481391243133-f96216dcb5d2?q=80&w=600&auto=format&fit=crop"
  ];

  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-16 px-4">
           <div className="flex items-center justify-center gap-3">
             <div className="w-12 h-[1px] bg-rose-600"></div>
             <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Follow @VasmiBakery</span>
             <div className="w-12 h-[1px] bg-rose-600"></div>
           </div>
           <h2 className="text-4xl md:text-5xl font-extralight text-slate-900 tracking-tighter leading-tight">
             Feast your eyes on our <span className="font-normal text-rose-600 italic">fresh</span> creations <br />
             and bakery delights.
           </h2>
        </div>

        {/* Horizontal Scroll / Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 lg:gap-6">
          {photos.map((src, i) => (
            <div 
              key={i} 
              className={`relative overflow-hidden group aspect-square ${i === 2 ? 'md:aspect-auto md:h-full' : ''} rounded-[2rem] md:rounded-[3rem] cursor-pointer shadow-xl shadow-slate-200/50`}
            >
              <img 
                src={src} 
                alt="Instagram" 
                className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-110 group-hover:rotate-2"
              />
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center">
                 <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-900 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <Instagram className="w-6 h-6" />
                 </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default InstagramGallery;
