import React from "react";
import { ArrowRight, Calendar, User } from "lucide-react";

const BlogShowcase = () => {
  const blogs = [
    {
      title: "The secret to perfectly crusty sourdough bread",
      desc: "Discover why steam and temperature are your best friends in the oven.",
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop",
      date: "Oct 12, 2024",
      author: "Master Baker"
    },
    {
      title: "10 must-have tools for every home pastry chef",
      desc: "From digital scales to specialized whisks, here's what you need.",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop",
      date: "Oct 08, 2024",
      author: "Chef Sarah"
    },
    {
      title: "Our favorite autumn flavors: Pumpkin and Spice",
      desc: "How we source the best seasonal ingredients for our tarts.",
      image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=800&auto=format&fit=crop",
      date: "Oct 05, 2024",
      author: "Artisan Team"
    }
  ];

  return (
    <section className="py-24 bg-[#FAF9F6]">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 px-4">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-[1px] bg-rose-600"></div>
              <span className="text-rose-600 font-bold text-[10px] uppercase tracking-[0.4em]">Our Kitchen Wisdom</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-extralight text-slate-900 tracking-tighter leading-tight">
              Inspirational <span className="font-normal text-rose-600 italic">recipes</span> and behind <br />
              the scenes in our craft.
            </h2>
          </div>
          <button className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-[#1B1E2B] hover:text-rose-600 transition-colors group">
            All Articles <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-2" />
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {blogs.map((blog, i) => (
            <div key={i} className="group cursor-pointer space-y-8">
              <div className="relative aspect-[4/3] rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200/50">
                <img 
                  src={blog.image} 
                  alt={blog.title} 
                  className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-110"
                />
                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">
                   Bakery Secrets
                </div>
              </div>
              
              <div className="space-y-4 px-2">
                <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{blog.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5" />
                    <span>{blog.author}</span>
                  </div>
                </div>
                
                <h3 className="text-2xl font-normal text-slate-900 tracking-tight leading-tight group-hover:text-rose-600 transition-colors">
                  {blog.title}
                </h3>
                
                <p className="text-slate-500 font-light leading-relaxed">
                  {blog.desc}
                </p>

                <div className="pt-2">
                   <div className="w-8 h-[1px] bg-slate-200 group-hover:w-full group-hover:bg-rose-300 transition-all duration-700"></div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default BlogShowcase;
