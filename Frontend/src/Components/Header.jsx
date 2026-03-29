import React, { useState, useEffect, useRef, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../Context/CartContext";
import { UserContext } from "../Context/UserContext";
import { API_BASE_URL } from "../config";
import cake2 from "../assets/carosual/cake2.jpg";
import logo from "../assets/logo/cake_time.jpg";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const searchRef = useRef(null);
  
  const { cartCount } = useCart();
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchActive(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/searchs?query=${encodeURIComponent(searchQuery)}&category=all`
        );
        if (response.data?.products) {
          setSearchResults(response.data.products.slice(0, 5));
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Search error:", err);
      }
    };
    
    const timeoutId = setTimeout(fetchSearchResults, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/categories/categories`);
        setCategories(response.data.categories || []);
      } catch (err) {
        console.error("Error fetching categories for header:", err);
      }
    };
    fetchCategories();
  }, []);

  const parseProductImages = (images) => {
    try {
      if (!images) return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
      if (Array.isArray(images)) return images;
      if (typeof images === "string") {
        try {
          const parsed = JSON.parse(images);
          return Array.isArray(parsed) ? parsed : [images];
        } catch {
          return images.includes(",") ? images.split(",").map((i) => i.trim()) : [images];
        }
      }
      return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
    } catch {
      return ["https://placehold.co/400x400/f8fafc/94a3b8?text=Product"];
    }
  };

  // Categories are now loaded dynamically from API

  return (
    <div className="relative w-full h-[80px] bg-[#fff5f5] z-50">

      {/* 🔶 Top Chocolate Shape */}
      <div className="absolute top-0 right-0 w-[55%] sm:w-[50%] md:w-[70%] h-full bg-gradient-to-r from-[#ad1457] to-[#ff4d91] rounded-bl-[80px] sm:rounded-bl-[120px]"></div>


     

      {/* 🍰 Content Container */}
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-3 sm:px-6 md:px-8 relative z-10">

        {/* LEFT: Branding */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3">
          <img src={logo} alt="Cake Time Logo" className="w-[50px] h-[48px] sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full shadow-md object-cover border-2 border-[#ad1457]" />
          <h1 className="text-[14px] sm:text-xl md:text-2xl font-extrabold text-[#ad1457] whitespace-nowrap tracking-tight">
            CakeTimeVizag
          </h1>
        </Link>

        {/* CENTER: Desktop Navbar */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-10 font-bold text-white text-sm uppercase tracking-widest">
          <Link to="/" className="hover:text-pink-200 transition-all hover:scale-110 active:scale-95">Home</Link>
          <Link to="/products" className="hover:text-pink-200 transition-all hover:scale-110 active:scale-95">Product</Link>
          
          {/* Desktop Shop Dropdown */}
          <div className="relative group">
            <Link 
              to="/shop" 
              className="hover:text-pink-200 transition-all hover:scale-110 active:scale-95 flex items-center gap-1"
            >
            Categories
              <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
            
            <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 py-2 border border-pink-100">
              {categories.map((item, index) => (
                <Link
                  key={item.category_id || index}
                  to={`/category/${item.category_id}`}
                  className="block px-6 py-3 text-gray-700 hover:bg-pink-50 hover:text-[#ad1457] transition-colors text-xs font-semibold tracking-wide border-b border-pink-50 last:border-0"
                >
                  {item.category_name}
                </Link>
              ))}
            </div>
          </div>
          <Link to="/about" className="hover:text-pink-200 transition-all hover:scale-110 active:scale-95">About</Link>
          <Link to="/contact" className="hover:text-pink-200 transition-all hover:scale-110 active:scale-95">Contact</Link>
        </nav>

        {/* RIGHT: Actions */}
        <div className="hidden md:flex items-center gap-4 lg:gap-6">
          
          {/* Desktop Search Area */}
          <div className="relative" ref={searchRef}>
            <div className={`flex items-center bg-white/10 rounded-full transition-all duration-300 border border-transparent ${isSearchActive ? 'w-64 bg-white border-pink-200 shadow-lg' : 'w-10 hover:bg-white/20'}`}>
              <button 
                onClick={() => {
                   if (!isSearchActive) setIsSearchActive(true);
                   else {
                      if(searchQuery.trim()) {
                         navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
                         setIsSearchActive(false);
                      } else {
                         setIsSearchActive(false);
                      }
                   }
                }}
                className={`p-2.5 transition-colors ${isSearchActive ? 'text-[#ad1457]' : 'text-white hover:text-pink-200'}`} aria-label="Search">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              
              <input 
                type="text"
                placeholder="Search cakes..."
                className={`bg-transparent outline-none text-sm text-gray-700 placeholder-gray-400 transition-all duration-300 ${isSearchActive ? 'w-full pr-4 opacity-100' : 'w-0 opacity-0 px-0'}`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchActive(true)}
                onKeyDown={(e) => {
                  if(e.key === 'Enter' && searchQuery.trim()) {
                    navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
                    setIsSearchActive(false);
                  }
                }}
              />
            </div>
            
            {/* Desktop Search Dropdown */}
            {isSearchActive && searchQuery.trim() && (
              <div className="absolute top-12 right-0 w-80 bg-white rounded-xl shadow-2xl py-2 border border-pink-100 z-50">
                {searchResults.length > 0 ? (
                  <div className="flex flex-col">
                    {searchResults.map((item) => {
                      const images = parseProductImages(item.product_images);
                      const imgUrl = images[0].startsWith('http') ? images[0] : `${API_BASE_URL}/uploads/products/${images[0]}`;
                      return (
                        <Link 
                          key={item.product_id}
                          to={`/product/${item.product_id}`}
                          onClick={() => {
                            setIsSearchActive(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-3 px-4 py-2 hover:bg-pink-50 transition-colors border-b border-pink-50 last:border-0"
                        >
                          <img src={imgUrl} alt={item.product_name} className="w-10 h-10 object-cover rounded-md border border-pink-100" onError={(e) => (e.target.src = "https://placehold.co/400x400/f8fafc/94a3b8?text=Product")} />
                          <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-semibold text-gray-800 truncate">{item.product_name}</span>
                            <span className="text-xs text-[#ad1457] font-bold">₹{item.price}</span>
                          </div>
                        </Link>
                      );
                    })}
                    <Link
                      to={`/search?query=${encodeURIComponent(searchQuery)}`}
                      onClick={() => setIsSearchActive(false)}
                      className="block text-center text-xs text-[#ad1457] font-bold p-3 hover:bg-pink-50 flex items-center justify-center gap-1 border-t border-pink-100"
                    >
                      View all results
                      <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </div>
                ) : (
                  <div className="px-4 py-3 text-sm text-gray-500 text-center">
                    No products found for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Cart Button */}
          <Link to="/cart" className="relative text-white hover:text-pink-200 transition-colors hover:scale-110 active:scale-95 flex items-center" aria-label="Cart">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-white text-[#ad1457] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            )}
          </Link>
          
          {/* User Icon / Dropdown */}
          <div className="relative z-50">
            <button 
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              onBlur={() => setTimeout(() => setIsUserMenuOpen(false), 200)}
              className="text-white hover:text-pink-200 transition-colors hover:scale-110 active:scale-95 flex items-center justify-center p-1" aria-label="User Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
            
            {/* Dropdown Menu */}
            <div className={`absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl py-2 border border-pink-100 transition-all duration-300 origin-top-right ${isUserMenuOpen ? "scale-100 opacity-100 visible" : "scale-95 opacity-0 invisible"}`}>
              {user ? (
                <>
                  <div className="px-4 py-3 border-b border-gray-100 bg-pink-50/50">
                    <p className="text-sm font-bold text-[#ad1457] truncate">{user.name || "User"}</p>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{user.email || ""}</p>
                  </div>
                  <div className="py-1">
                    <Link to="/profile" className="block px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-pink-50 hover:text-[#ad1457] transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      My Profile
                    </Link>
                    <Link to="/wishlist" className="block px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-pink-50 hover:text-[#ad1457] transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                      Wishlist
                    </Link>
                    <Link to="/order-tracking" className="block px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-pink-50 hover:text-[#ad1457] transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                      My Orders
                    </Link>
                  </div>
                  <div className="border-t border-gray-100 pt-1 mt-1">
                    <button onClick={() => { logout(); navigate("/"); }} className="w-full text-left block px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-2 px-3 space-y-2">
                  <Link to="/login" className="block w-full text-center py-2 text-sm font-bold text-[#ad1457] border border-[#ad1457] rounded-lg hover:bg-pink-50 transition-colors">
                    Login
                  </Link>
                  <Link to="/register" className="block w-full text-center py-2 text-sm font-bold text-white bg-[#ad1457] rounded-lg hover:bg-pink-700 transition-colors shadow-sm">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Buttons */}
        <div className="flex md:hidden items-center gap-1.5 sm:gap-3">
          {/* Mobile Search Toggle */}
          <button onClick={() => { setIsMobileSearchOpen(true); setTimeout(() => document.getElementById('mobile-search')?.focus(), 100); }} className="text-white p-1.5 sm:p-2 hover:bg-white/20 rounded-full transition-colors" aria-label="Search">
            <svg className="w-[18px] h-[18px] sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          
          {/* Mobile Cart */}
          <Link to="/cart" className="relative text-white p-1.5 sm:p-2 hover:bg-white/20 rounded-full transition-colors" aria-label="Cart">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-0 sm:top-0 sm:right-0 bg-white text-[#ad1457] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            )}
          </Link>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="text-white p-1.5 sm:p-2 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Open Menu"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 📱 Mobile Navigation Drawer */}
      <div className={`fixed inset-0 z-[100] transition-visibility duration-300 ${isMenuOpen ? "visible" : "invisible"}`}>
        {/* Overlay */}
        <div 
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isMenuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setIsMenuOpen(false)}
        ></div>
        
        {/* Drawer */}
        <div className={`absolute right-0 top-0 h-full w-[280px] bg-white shadow-2xl transition-transform duration-300 ease-out transform ${isMenuOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
              <span className="text-xl font-bold text-[#ad1457]">Navigation</span>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              <MobileNavLink to="/" onClick={() => setIsMenuOpen(false)}>Home</MobileNavLink>
              <MobileNavLink to="/products" onClick={() => setIsMenuOpen(false)}>Product</MobileNavLink>
              
              {/* Mobile Shop Accordion */}
              <div className="flex flex-col">
                <button 
                  onClick={() => setIsShopOpen(!isShopOpen)}
                  className="flex items-center justify-between w-full p-3 text-gray-700 font-semibold hover:bg-pink-50 rounded-lg transition-colors"
                >
                  <span>Shop</span>
                  <svg className={`w-4 h-4 transition-transform ${isShopOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${isShopOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
                  <div className="pl-4 py-2 flex flex-col gap-1">
                    {categories.map((item, index) => (
                      <Link
                        key={item.category_id || index}
                        to={`/category/${item.category_id}`}
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsShopOpen(false);
                        }}
                        className="p-2 text-sm text-gray-600 hover:text-[#ad1457] hover:bg-pink-50 rounded-md transition-colors"
                      >
                        {item.category_name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <MobileNavLink to="/about" onClick={() => setIsMenuOpen(false)}>About</MobileNavLink>
              <MobileNavLink to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</MobileNavLink>
            </nav>

            <div className="mt-auto pt-4 flex flex-col gap-3 border-t border-gray-100">
              {user ? (
                <>
                   <div className="p-3 bg-pink-50 rounded-xl mb-1 flex items-center gap-3">
                      <div className="bg-[#ad1457] text-white w-10 h-10 flex items-center justify-center rounded-full font-bold text-lg shadow-sm">
                        {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-bold text-[#ad1457] text-sm truncate">{user.name || "User"}</span>
                        <span className="text-xs text-gray-500 truncate">{user.email || ""}</span>
                      </div>
                   </div>
                   <div className="flex flex-col gap-1">
                     <MobileNavLink to="/profile" onClick={() => setIsMenuOpen(false)}>
                        <div className="flex items-center gap-3">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                           My Profile
                        </div>
                     </MobileNavLink>
                     <MobileNavLink to="/wishlist" onClick={() => setIsMenuOpen(false)}>
                        <div className="flex items-center gap-3">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                           Wishlist
                        </div>
                     </MobileNavLink>
                     <MobileNavLink to="/order-tracking" onClick={() => setIsMenuOpen(false)}>
                        <div className="flex items-center gap-3">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                           My Orders
                        </div>
                     </MobileNavLink>
                   </div>
                   <button 
                     onClick={() => { logout(); setIsMenuOpen(false); navigate("/"); }}
                     className="w-full mt-2 flex items-center justify-center gap-2 py-3 text-red-500 font-bold uppercase tracking-wider border border-red-100 rounded-xl hover:bg-red-50 transition-colors"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                     Logout
                   </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full text-center py-3 text-[#ad1457] font-bold uppercase tracking-wider border-2 border-[#ad1457] rounded-xl hover:bg-pink-50 transition-colors"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsMenuOpen(false)}
                    className="w-full text-center py-3 bg-[#ad1457] text-white font-bold uppercase tracking-wider rounded-xl hover:bg-pink-700 transition-colors shadow-md"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 📱 Mobile Search Overlay */}
      <div className={`fixed inset-0 z-[110] bg-white transition-opacity duration-300 ease-in-out ${isMobileSearchOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"}`}>
        <div className={`flex flex-col h-full transform transition-transform duration-300 ease-out ${isMobileSearchOpen ? "translate-y-0" : "-translate-y-4"}`}>
          <div className="p-4 border-b border-pink-100 flex items-center gap-3 bg-white shadow-sm relative z-20">
            <button onClick={() => { setIsMobileSearchOpen(false); setSearchQuery(""); }} className="text-gray-500 p-2 hover:bg-gray-100 rounded-full">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </button>
            <div className="flex-1 relative">
               <input 
                 id="mobile-search"
                 type="text" 
                 placeholder="Search for cakes, desserts..." 
                 className="w-full bg-gray-50 rounded-full py-2.5 pl-4 pr-10 text-sm outline-none border border-transparent focus:border-pink-200 focus:bg-white transition-colors"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 onKeyDown={(e) => {
                  if(e.key === 'Enter' && searchQuery.trim()) {
                    navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
                    setIsMobileSearchOpen(false);
                  }
                 }}
               />
               {searchQuery && (
                 <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
               )}
            </div>
            <button 
              onClick={() => {
                if(searchQuery.trim()) {
                  navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
                  setIsMobileSearchOpen(false);
                }
              }}
              className="text-white font-semibold bg-[#ad1457] p-2.5 rounded-full shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto bg-gray-50/30 p-4 pb-20 relative z-10">
             {searchQuery.trim() ? (
               searchResults.length > 0 ? (
                 <div className="flex flex-col gap-3">
                   {searchResults.map((item) => {
                      const images = parseProductImages(item.product_images);
                      const imgUrl = images[0].startsWith('http') ? images[0] : `${API_BASE_URL}/uploads/products/${images[0]}`;
                      return (
                        <Link 
                          key={item.product_id}
                          to={`/product/${item.product_id}`}
                          onClick={() => {
                            setIsMobileSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-4 bg-white p-3 rounded-xl shadow-sm border border-pink-50"
                        >
                          <img src={imgUrl} alt={item.product_name} className="w-14 h-14 object-cover rounded-lg border border-gray-100" onError={(e) => (e.target.src = "https://placehold.co/400x400/f8fafc/94a3b8?text=Product")} />
                          <div className="flex flex-col overflow-hidden">
                            <span className="text-[15px] font-semibold text-gray-800 line-clamp-1">{item.product_name}</span>
                            <span className="text-sm text-[#ad1457] font-bold mt-0.5">₹{item.price}</span>
                          </div>
                          <div className="ml-auto text-gray-300">
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                          </div>
                        </Link>
                      );
                   })}
                   <Link
                      to={`/search?query=${encodeURIComponent(searchQuery)}`}
                      onClick={() => setIsMobileSearchOpen(false)}
                      className="mt-4 w-full bg-[#ad1457] text-white text-center py-3 rounded-xl font-bold uppercase tracking-wider text-sm shadow-md flex items-center justify-center gap-2"
                    >
                      View all results
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </Link>
                 </div>
               ) : (
                 <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                    <svg className="w-12 h-12 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p className="font-medium text-gray-800 mb-1">No results found</p>
                    <p className="text-sm">We couldn't find anything matching "{searchQuery}"</p>
                 </div>
               )
             ) : (
               <div className="flex flex-col h-full items-center pt-20 text-gray-400">
                  <svg className="w-16 h-16 mb-6 text-pink-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  <p className="font-medium text-gray-600 mb-2">Start typing to search...</p>
                  <p className="text-sm text-center max-w-[220px] text-gray-400">Find your favorite cakes, desserts, and celebration items</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileNavLink({ to, children, onClick }) {
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className="p-3 text-gray-700 font-semibold hover:bg-pink-50 rounded-lg transition-colors"
    >
      {children}
    </Link>
  );
}