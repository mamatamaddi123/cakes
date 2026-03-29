import React, { useState, useEffect } from "react";
import logo from "../assets/logo/cake_time.jpg";
import bgImage from "../assets/heroc.jpg";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../config";

import {
  Facebook,
  Instagram,
  Twitter,
  Mail,
  Phone,
  MapPin,
  X,
  ShieldCheck,
  FileText,
  RotateCcw,
} from "lucide-react";

export default function Footer() {
  const [settings, setSettings] = useState({
    phone: "+91 98765 43210",
    email: "support@caketime.com",
    address: "Mumbai, India",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/settings`);
        const data = await response.json();
        if (data.success && data.settings) {
          setSettings({
            phone: data.settings.phone || "+91 98765 43210",
            email: data.settings.email || "support@caketime.com",
            address: data.settings.address || "Mumbai, India",
          });
        }
      } catch (e) {
        console.error("Failed to load company settings for footer", e);
      }
    };
    fetchSettings();
  }, []);

  return (
    <footer className="relative text-white">

      {/* 🍰 Background Image (Clear Visible) */}
      <div className="absolute inset-0">
        <img
          src={bgImage}
          alt="cake"
          className="w-full h-full object-cover opacity-30"
        />

        {/* Light overlay only */}
        <div className="absolute inset-0 bg-gradient-to-r from-pink-700/80 via-pink-600/80 to-rose-500/80"></div>
      </div>

      {/* 🔝 Pronounced Curve/Wave */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none -mt-[1px]">
        <svg
          className="relative block w-full h-[20px] md:h-[50px]"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            className="fill-[#fff7ed]"
          ></path>
        </svg>
      </div>

      {/* 📦 Content */}
      <div className="relative max-w-7xl mx-auto px-6 py-4 md:py-14 grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-10">

        {/* 🧁 Brand */}
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-1">
            <img src={logo} alt="CakeTime Logo" className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-lg" />
            <h2 className="text-2xl font-bold">CakeTime Vizag</h2>
          </div>
          <p className="text-sm text-pink-100">
            Freshly baked happiness delivered to your doorstep 💕
          </p>
        </div>


        {/* 🔗 Links */}
        <div>
          <h3 className="font-semibold text-lg mb-1">Quick Links</h3>
          <ul className="space-y-1 md:space-y-2 text-sm text-pink-100">
            <li className="hover:text-white cursor-pointer"><Link to="/">Home</Link></li>
            <li className="hover:text-white cursor-pointer"><Link to="/about">About</Link></li>
            <li className="hover:text-white cursor-pointer"><Link to="/products">Shop</Link></li>
            <li className="hover:text-white cursor-pointer"><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        {/* 📞 Contact */}
        <div>
          <h3 className="font-semibold text-lg mb-1">Contact</h3>
          <ul className="space-y-1 md:space-y-3 text-sm text-pink-100">
            <li className="flex items-center gap-2">
              <Phone size={16} /> {settings.phone}
            </li>
            <li className="flex items-center gap-2">
              <Mail size={16} /> {settings.email}
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} /> {settings.address}
            </li>
          </ul>
        </div>

        {/* 📜 Policies */}
        <div>
          <h3 className="font-semibold text-lg mb-1">Policies</h3>
          <ul className="space-y-1 md:space-y-2 text-sm text-pink-100">
            <li className="hover:text-white cursor-pointer transition-colors">
              <Link to="/terms-and-conditions" className="flex items-center gap-2">
                <FileText size={16} /> Terms & Conditions
              </Link>
            </li>
            <li className="hover:text-white cursor-pointer transition-colors">
              <Link to="/privacy-policy" className="flex items-center gap-2">
                <ShieldCheck size={16} /> Privacy Policy
              </Link>
            </li>
            <li className="hover:text-white cursor-pointer transition-colors">
              <Link to="/refund-policy" className="flex items-center gap-2">
                <RotateCcw size={16} /> Refund Policy
              </Link>
            </li>
          </ul>
        </div>

      </div>

      {/* 🔻 Bottom */}
      <div className="relative text-center py-1 md:py-2 text-sm text-pink-100 border-t border-pink-400">
        © 2026 CakeTime. All Rights Reserved.
      </div>
    </footer>
  );
}