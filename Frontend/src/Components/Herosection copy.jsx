import { useState, useEffect } from "react";
import masalaImage from "../assets/masala.jpg";

import cinnamon from "../assets/cinnamon.png";
import saffron from "../assets/saffron.png";
import clove from "../assets/clove.png";


import upImage from "../assets/carosual/up.png";
import downImage from "../assets/carosual/down1.jpeg";

export default function SpiceHero() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  return (
    <div
      className="min-h-screen w-full relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg,#1a0800 0%,#5d0c0c 40%,#1a0a02 100%)",
      }}
    >
      {/* GOOGLE FONTS */}
      <style>
        {`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&family=Playfair+Display:wght@600;700&display=swap');

        @keyframes float {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }

        @keyframes fadeLeft {
          from {opacity:0; transform:translateX(-60px)}
          to {opacity:1; transform:translateX(0)}
        }

        @keyframes fadeRight {
          from {opacity:0; transform:translateX(60px)}
          to {opacity:1; transform:translateX(0)}
        }

        @keyframes shimmer {
          0% { background-position:-200% center }
          100% { background-position:200% center }
        }

        .animate-left { animation: fadeLeft 1s ease forwards }
        .animate-right { animation: fadeRight 1s ease forwards }

        .spice-card{
          transition:0.3s;
        }

        .spice-card:hover{
          transform:translateY(-6px) scale(1.05);
        }

        .shimmer-text{
          background: linear-gradient(90deg,#ded24a,#F5C518,#C0392B,#FFD700);
          background-size:300% auto;
          -webkit-background-clip:text;
          -webkit-text-fill-color:transparent;
          animation: shimmer 4s linear infinite;
        }

        .cta-btn:hover{
          transform:translateY(-3px);
          box-shadow:0 20px 40px rgba(192,57,43,0.4);
        }

      `}
      </style>

      {/* Animated particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-10"
            style={{
              width: Math.random() * 6 + 2 + "px",
              height: Math.random() * 6 + 2 + "px",
              background: ["#C0392B", "#F5C518", "#E74C3C", "#FFD700"][i % 4],
              left: Math.random() * 100 + "%",
              top: Math.random() * 100 + "%",
              animation: `float ${Math.random() * 8 + 6}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* HERO SECTION */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center min-h-screen">

        {/* LEFT IMAGE */}
        <div
          className={`lg:w-[65%] self-stretch relative ${
            visible ? "animate-left" : "opacity-0"
          }`}
        >
          
          <img
            src={downImage}
            alt="spices bottom"
            className="absolute bottom-0 left-0 z-10 drop-shadow-2xl hover:scale-105 transition-transform duration-500"
            style={{
              maxWidth: 900,
              maxHeight: 1000,
              width: "100%",
              objectFit: "cover",
              filter: "drop-shadow(0 20px 60px rgba(192,57,43,0.3))",
            }}
          />
        </div>

        {/* RIGHT CONTENT */}
        <div
          className={`lg:w-[35%] flex flex-col gap-5 px-6 lg:px-10 ${
            visible ? "animate-right" : "opacity-0"
          }`}
        >
          {/* title */}
          <h1
            className="text-4xl lg:text-5xl text-[#FDF3E3] leading-tight"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Pure & Authentic <br />
            <span className="shimmer-text italic">Indian</span> Spices
          </h1>

          {/* description */}
          <p
            className="text-[#FDF3E3]/70 text-base leading-relaxed"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Discover authentic hand-picked spices sourced directly from farms.
            Rich aroma, vibrant color and traditional taste in every pinch.
          </p>

          {/* small spice cards */}
          <div className="grid grid-cols-3 gap-3">

            <div className="spice-card bg-[#2a0f06]/70 backdrop-blur-md rounded-xl p-2 flex items-center justify-center">
              <img src={cinnamon} alt="cinnamon" className="h-12 object-contain" />
            </div>

            <div className="spice-card bg-[#2a0f06]/70 backdrop-blur-md rounded-xl p-2 flex items-center justify-center">
              <img src={saffron} alt="saffron" className="h-12 object-contain" />
            </div>

            <div className="spice-card bg-[#2a0f06]/70 backdrop-blur-md rounded-xl p-2 flex items-center justify-center">
              <img src={clove} alt="clove" className="h-12 object-contain" />
            </div>

          </div>

          {/* button */}
          <button
            className="cta-btn mt-3 px-5 py-2 rounded-full font-medium text-sm"
            style={{
              background: "linear-gradient(135deg,#C0392B,#F5C518)",
              color: "#1a0800",
              fontFamily: "Poppins, sans-serif",
            }}
          >
            Explore Spices
          </button>
        </div>
      </div>
    </div>
  );
}