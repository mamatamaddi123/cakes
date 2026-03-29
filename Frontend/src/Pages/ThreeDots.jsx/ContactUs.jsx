import React, { useState, useEffect } from "react";
import { Phone, Mail, MapPin, Globe } from "lucide-react";
import cakeImg from "../../assets/cakegirl.jpg"; 
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function Contact() {
  const [settings, setSettings] = useState({
    phone: "+91 98765 43210",
    website: "www.caketime.com",
    email: "admin@caketimevizag.com",
    address: "Besides Mi showroom, MIG 14, Last Bus Stop, H B Colony, Visakhapatnam, Andhra Pradesh 530022",
    map_url: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3799.9804926985125!2d83.32164829999999!3d17.7455583!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3943ba9d4f183f%3A0xeba8bfaf1d0d9b3d!2sCakeTime%20vizag!5e0!3m2!1sen!2sin!4v1774627519029!5m2!1sen!2sin"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/admin/settings`);
        if (response.data.success && response.data.settings) {
          setSettings(response.data.settings);
        }
      } catch (error) {
        console.error("Error fetching contact settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#fff5f5]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ad1457]"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#fff5f5] min-h-screen">

      {/* 🔥 TOP SECTION */}
      <div className="grid md:grid-cols-2 items-center px-6 md:px-20 py-8 gap-10">
        
        {/* LEFT CONTENT */}
        <div className="md:pt-16 pt-8">
          <h1 className="text-4xl md:text-5xl font-semibold text-[#ad1457] leading-snug mb-4">
            Get Your <br /> Dream Cake
          </h1>
          <p className="text-gray-600 mb-6 text-lg">
            Yummy from the first bite
          </p>

          {/* CONTACT CARD */}
          <div className="bg-[#d81b60] text-white rounded-xl shadow-lg overflow-hidden w-full md:w-[80%]">
            
            <div className="bg-[#880e4f] text-center py-3 text-xl font-semibold">
              Contact Us
            </div>

            <div className="p-5 space-y-4 text-sm">

              <div className="flex items-center gap-3">
                <Phone size={18} />
                <span>{settings.phone}</span>
              </div>

              <div className="flex items-center gap-3">
                <Globe size={18} />
                <span>{settings.website}</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} />
                <span>{settings.email}</span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-1" />
                <span>
                  {settings.address}
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="flex justify-center">
          <img
            src={cakeImg}
            alt="cake"
            className="w-[350px] md:w-[500px] rounded-3xl shadow-2xl object-cover"
          />
        </div>
      </div>

      {/* 🗺️ MAP SECTION (BOTTOM FULL WIDTH) */}
      <div className="px-6 md:px-20 pb-16">
        <div className="rounded-3xl overflow-hidden shadow-xl">
          <iframe
            title="map"
            src={settings.map_url.startsWith('http') ? settings.map_url : `https://www.google.com/maps?q=${encodeURIComponent(settings.map_url)}&output=embed`}
            width="100%"
            height="450"
            loading="lazy"
            allowFullScreen=""
            referrerPolicy="no-referrer-when-downgrade"
            className="border-0"
          ></iframe>
        </div>
      </div>

    </div>
  );
}