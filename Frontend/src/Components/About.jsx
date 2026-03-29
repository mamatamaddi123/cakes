import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import cake2 from "../assets/carosual/cake2.jpg";
import abg from "../assets/abg.png";
import freshImg from "../assets/fresh.png"; 
import customImg from "../assets/custom.png";
import deliveryImg from "../assets/delivery.png";
import ab2 from "../assets/ab2.jpg";

const floatVariants = {
  animate: {
    y: [0, -16, 0],
    transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
  },
};

const features = [
  {
    title: "Fresh Ingredients",
    desc: "Premium, locally sourced ingredients — picked for purity, flavor, and love.",
    img: freshImg, 
    accent: "#ad1457",
  },
  {
    title: "Custom Designs",
    desc: "Every cake is a canvas. Tell us your dream and we'll bake it to life.",
    img: customImg,
    accent: "#d81b60",
  },
  {
    title: "Fast Delivery",
    desc: "Delivered fresh, on time, at your door — still warm from the oven.",
    img: deliveryImg,
    accent: "#ff4d91",
  },
];

export default function About() {
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);

  return (
    <div
      style={{
        fontFamily: "'DM Serif Display', serif",
        background: "#fff5f5",
        color: "#1c1008",
        overflowX: "hidden",
      }}
    >
      {/* HERO */}
      <div
        ref={heroRef}
        style={{
          position: "relative",
          height: "60vh", 
          overflow: "hidden",
        }}
      >
        <motion.img
          src={abg}
          alt="hero"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            y: heroY,
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(160deg, rgba(0,0,0,0.6), rgba(173,20,87,0.4))",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            textAlign: "center",
            padding: "1rem",
            color: "#fff",
          }}
        >
          <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)" }}>
            Sweet Stories
          </h1>
          <p style={{ maxWidth: 400, marginTop: 10 }}>
            Handcrafted cakes made with love and passion
          </p>
        </div>
      </div>

      {/* STORY */}
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "20px 20px 30px", // ✅ reduced top and bottom spacing
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 40,
          alignItems: "center",
        }}
      >
        <img
          src={ab2}
          style={{
            width: "100%",
            borderRadius: 20,
            height: 300,
            objectFit: "cover",
          }}
        />

        <div>
          <h2 style={{ fontSize: "2.5rem", marginTop: 0 }}>
            Baked with <span style={{ color: "#ad1457" }}>Love</span>
          </h2>
          <p style={{ marginTop: 10, color: "#666" }}>
            Our bakery creates unforgettable moments with every cake.
          </p>
          <Link 
            to="/contact" 
            style={{ 
              display: "inline-block", 
              marginTop: 20, 
              padding: "12px 30px", 
              background: "#ad1457", 
              color: "#fff", 
              borderRadius: 50, 
              textDecoration: "none",
              fontWeight: "bold",
              fontSize: "0.9rem",
              boxShadow: "0 10px 20px rgba(173,20,87,0.2)"
            }}
          >
            Contact Us
          </Link>
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ padding: "30px 20px 60px" }}>
        <h2 style={{ textAlign: "center", fontSize: "2.5rem" }}>
          Why Choose Us
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 20,
            maxWidth: 1100,
            margin: "30px auto 0",
          }}
        >
          {features.map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -8 }}
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 20,
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                overflow: "hidden",
              }}
            >
              {/* IMAGE ONLY FOR FIRST CARD */}
              {item.img && (
                <img
                  src={item.img}
                  style={{
                    width: "100%",
                    height: 140,
                    objectFit: "cover",
                    borderRadius: 12,
                    marginBottom: 15,
                  }}
                />
              )}

              <div style={{ fontSize: "2rem" }}>{item.icon}</div>

              <h3 style={{ fontSize: "1.4rem", marginTop: 10 }}>
                {item.title}
              </h3>

              <p style={{ color: "#666", marginTop: 8 }}>
                {item.desc}
              </p>

              <div
                style={{
                  marginTop: 15,
                  height: 3,
                  width: 40,
                  background: item.accent,
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}