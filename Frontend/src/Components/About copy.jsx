import { motion } from "framer-motion";
import spiceImg from "../assets/masala.jpg";
import spicesabout from "../assets/spicesabout.jpg";
import mirchi from "../assets/mirchi.jpg";

export default function About() {
  return (
    <div className="bg-[#fff7ed] text-gray-800">

      {/* HERO SECTION */}
      <section className="relative h-[60vh] flex items-center justify-center text-center">
        <img
          src={spicesabout}
          alt="spices"
          className="absolute w-full h-full object-cover brightness-50"
        />

        <div className="relative z-10 text-white px-6">
          <h1 className="text-5xl font-bold mb-4">
            Our Spice Story 🌶️
          </h1>
          <p className="text-lg max-w-2xl mx-auto">
            Bringing authentic Indian spices from farms to your kitchen with
            rich aroma and natural flavor.
          </p>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="max-w-7xl mx-auto py-20 px-6 grid md:grid-cols-2 gap-12 items-center">
        
        <motion.img
          src={mirchi}
          alt="spices"
          className="rounded-3xl shadow-xl"
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        />

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-bold text-red-700 mb-6">
            About Our Spices
          </h2>

          <p className="mb-4 text-lg">
            Our spices are carefully sourced from the best farms across India.
            We ensure every spice maintains its natural aroma, flavor and
            quality.
          </p>

         

          
        </motion.div>
      </section>

  
    </div>
  );
}