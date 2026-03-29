import React, { useEffect } from "react";

import Herosection from "../../Components/Herosection";
// import BenefitsSection from '../../Components/BenefitsSection'
import Categories from "../../Components/Categories";
import Products from "../../Components/Products";
import FeaturedProduct from "../../Components/FeaturedProduct";
// import ProductShowcase from '../../Components/ProductShowcase'
// import Choose from '../../Components/ChooseUs'
import About from "../../Components/About";
import Deals from "../../Components/Deals";
// import InstagramGallery from '../../Components/InstagramGallery'
// import Testimonials from '../../Components/Testimonials'
// import BlogShowcase from '../../Components/BlogShowcase'
// import Newsletter from '../../Components/Newsletter'

const Home = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white">
      {/* 1. Hero Composite Grid */}
      <Herosection />

      {/* 3. Core Offerings & Services */}
      <Categories />
      <Products />
      {/* <About/> */}
      <Deals />

      {/* 7. Product Gallery (Featured Masterpieces) */}
      <FeaturedProduct />

      {/* 9. Limited Offers & Savings */}
    </div>
  );
};

export default Home;
