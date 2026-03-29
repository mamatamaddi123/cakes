import ProductsList from "../../Components/Products";
import { motion } from "framer-motion";
import heroBg from "../../assets/hero-bg.png";

const Products = () => {
  return (
    <div className="bg-[#ffffff] min-h-screen pt-16">
      {/* HERO SECTION - REIMAGINED */}
      <div className="relative h-[350px] md:h-[450px] flex items-center justify-center overflow-hidden border-b-4 border-[#700201]/20 shadow-2xl">
        <img 
          src={heroBg} 
          alt="Bakery Hero" 
          className="absolute inset-0 w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-1000 ease-out" 
        />
        {/* Multi-layered overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60" />
        <div className="absolute inset-0 bg-[#700201]/10 mix-blend-overlay" />
        
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1
              className="text-5xl md:text-8xl font-bold text-white tracking-tight drop-shadow-2xl mb-4"
              style={{ fontFamily: "'Times New Roman', Times, serif" }}
            >
              Our Premium <span className="text-[#f59e0b]">Cakes</span>
            </h1>
            <div className="w-32 h-1.5 bg-[#f59e0b] mx-auto rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
            <p className="text-gray-100 mt-8 max-w-2xl mx-auto font-plus-jakarta italic text-xl md:text-3xl font-light drop-shadow-lg leading-relaxed">
              "Crafting sweet moments, one masterpiece at a time."
            </p>
          </motion.div>
        </div>
      </div>

      {/* CURATED SELECTION STRIP */}
      

      {/* MAIN PRODUCTS LIST */}
      <div className="py-12 md:py-20">
        <ProductsList showTitle={true} showBackground={false} limit={20} />
      </div>

    
      
    </div>
  );
};

export default Products;