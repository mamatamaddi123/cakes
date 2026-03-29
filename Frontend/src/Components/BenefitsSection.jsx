import React from 'react';
import { Leaf, Award, Recycle, CloudRain, ArrowRight } from 'lucide-react';

const BenefitsSection = () => {
  const values = [
    {
      icon: <Leaf className="w-6 h-6" />,
      title: "Natural Ingredients",
      desc: "No artificial colors or flavors. Only pure extracts."
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Certified Organic",
      desc: "Sourced from local farms with heritage grain seeds."
    },
    {
      icon: <Recycle className="w-6 h-6" />,
      title: "Eco-Friendly Packing",
      desc: "100% biodegradable and compostable materials."
    },
    {
      icon: <CloudRain className="w-6 h-6" />,
      title: "Zero Waste Policy",
      desc: "Unsold goods are donated to local communities."
    }
  ];

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
          
          {/* Main Dark Card */}
          <div className="lg:col-span-12 xl:col-span-5 bg-[#1B1E2B] rounded-[3rem] p-12 md:p-16 flex flex-col justify-between text-white relative overflow-hidden group">
            <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full border border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/80">Our Commitment</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-extralight tracking-tighter leading-tight">
                Crafting fresh <br />
                baked daily with <br />
                <span className="font-normal text-rose-500 italic">local</span> ingredients.
              </h2>
              <p className="text-slate-400 font-light leading-relaxed max-w-sm">
                We take pride in our sustainable approach, ensuring every bite is not only delicious but also kind to the planet.
              </p>
              <button className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest group-hover:text-rose-500 transition-colors">
                Learn About Sustainability <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
              </button>
            </div>
            
            {/* Background Texture */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          </div>

          {/* Feature Grid */}
          <div className="lg:col-span-12 xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
            {values.map((v, i) => (
              <div key={i} className="bg-[#FAF9F6] p-10 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center space-y-6 hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500 group">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-rose-600 shadow-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                  {v.icon}
                </div>
                <div className="space-y-3">
                  <h3 className="text-xl font-medium text-slate-900 tracking-tight">{v.title}</h3>
                  <p className="text-slate-500 font-light text-sm leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
