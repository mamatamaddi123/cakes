import React, { useState, useEffect } from "react";
import Slider from "react-slick";
import { motion } from "framer-motion";
import axios from "axios";
import { API_BASE_URL } from "../config";

import cake2 from "../assets/carosual/cake2.jpg";
import cake3 from "../assets/carosual/cake3.jpg";


export default function Herosection() {
  const [slides, setSlides] = useState([]);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/admin/carousel`);
        if (response.data.success) {
          const activeSlides = response.data.slides.filter(slide => slide.status === 'active');
          if (activeSlides.length > 0) {
            setSlides(activeSlides);
          } else {
            // Fallback to default slides if no active slides found from API
            setSlides(defaultSlides);
          }
        }
      } catch (error) {
        console.error("Error fetching carousel slides:", error);
        setSlides(defaultSlides);
      }
    };
    fetchSlides();
  }, []);

  const settings = {
    dots: true,
    infinite: true,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: false,
    pauseOnHover: false,
    accessibility: false,
  };

  const defaultSlides = [
    {
      id: "default-1",
      image: "",
      src: cake2,
      title: "Delicious Cream Cakes",
      subtitle: "Freshly baked everyday",
    }
  ];

  if (slides.length === 0) {
    return <div className="h-[50vh] md:h-[60vh] lg:h-[75vh] w-full bg-slate-100 animate-pulse"></div>;
  }

  return (
    <div className="relative w-full overflow-hidden">
      <Slider {...settings}>
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-[30vh] md:h-[60vh] lg:h-[75vh] w-full">

            {/* 🔥 Background Image with Zoom Animation */}
            <div className="absolute inset-0 overflow-hidden">
              <motion.img
                src={slide.image ? `${API_BASE_URL}/uploads/carousel/${slide.image}` : slide.src}
                alt={slide.title || "Hero banner"}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* 🌑 Gradient Overlay */}
            {/* Removed the dark gradient overlay to remove the shadow effect */}

            {/* ✨ Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-10">
              
              {slide.title && (
                <motion.h1
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1 }}
                  className="text-4xl md:text-7xl lg:text-8xl font-extrabold text-white mb-6"
                >
                  {slide.title}
                </motion.h1>
              )}

              {slide.subtitle && (
                <motion.p
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2 }}
                  className="text-lg md:text-2xl text-gray-200 max-w-2xl"
                >
                  {slide.subtitle}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.4 }}
              >
                
              </motion.div>

            </div>
          </div>
        ))}
      </Slider>

      {/* 🔵 Custom Dots Styling */}
      <style>{`
        .slick-dots li button:before {
          color: white;
          font-size: 14px;
          content: '•';
        }
        .slick-dots li.slick-active button:before {
          color: #ff4d91;
          font-size: 18px;
        }
      `}</style>
    </div>
  );
}