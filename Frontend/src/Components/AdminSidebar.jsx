import { API_BASE_URL } from "../config";
import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaImages,
  FaTachometerAlt,
  FaBoxOpen,
  FaUsers,
  FaShoppingCart,
  FaSignOutAlt,
  FaLeaf,
  FaTags,
  FaPercent,
  FaHandHoldingUsd,
  FaWarehouse,
  FaMapMarkerAlt,
  FaFileInvoiceDollar,
  FaTruck,
  FaListUl,
  FaCashRegister,
  FaChartLine,
  FaCog,
  FaChevronLeft,
  FaChevronRight,
  FaBarcode,
} from "react-icons/fa";
import { useAdmin } from "../Context/AdminContext";

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, admin } = useAdmin();
  const [companySettings, setCompanySettings] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/admin/settings`);
        if (response.data.success) {
          setCompanySettings(response.data.settings);
        }
      } catch (error) {
        console.error("Failed to fetch settings", error);
      }
    };
    fetchSettings();
  }, []);

  const menuItems = [
    { path: "/admin/dashboard", icon: <FaTachometerAlt />, label: "Dashboard" },
    { path: "/admin/carousel", icon: <FaImages />, label: "Hero Carousel" },
    { path: "/admin/products", icon: <FaBoxOpen />, label: "Products" },
    { path: "/admin/categories", icon: <FaListUl />, label: "Categories" },
    { path: "/admin/brands", icon: <FaTags />, label: "Brands" },
    { path: "/admin/orders", icon: <FaShoppingCart />, label: "Online Orders" },
    { path: "/admin/customers", icon: <FaUsers />, label: "Customers" },
    { path: "/admin/deals", icon: <FaHandHoldingUsd />, label: "Deals" },
    { path: "/admin/discounts", icon: <FaPercent />, label: "Discounts" },
    { path: "/admin/inventory", icon: <FaWarehouse />, label: "Inventory" },
    { path: "/admin/barcode", icon: <FaBarcode />, label: "Barcode Labels" },
    { path: "/admin/delivery-boys", icon: <FaTruck />, label: "Delivery Boys" },
    { path: "/admin/store-billing", icon: <FaCashRegister />, label: "Store Billing" },
    { path: "/admin/reports", icon: <FaChartLine />, label: "Reports" },
    { path: "/admin/pincodes", icon: <FaMapMarkerAlt />, label: "Pincodes" },
    {
      path: "/admin/tax",
      icon: <FaFileInvoiceDollar />,
      label: "Tax Management",
    },
    { path: "/admin/shipping", icon: <FaTruck />, label: "Shipping" },
    { path: "/admin/settings", icon: <FaCog />, label: "Company Settings" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <aside
      className={`${isCollapsed ? "w-20" : "w-64"} bg-slate-900 border-r border-slate-800 h-screen sticky top-0 flex flex-col transition-all duration-300 relative group/sidebar`}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-9 bg-green-600 text-white p-1.5 rounded-full shadow-lg z-50 hover:bg-green-700 transition-all"
        title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {isCollapsed ? (
          <FaChevronRight size={12} />
        ) : (
          <FaChevronLeft size={12} />
        )}
      </button>

      {/* Logo Section */}
      <div
        className={`p-6 flex items-center ${isCollapsed ? "justify-center" : "gap-3"} transition-all duration-300`}
      >
        <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-600/20 overflow-hidden flex-shrink-0">
          {companySettings?.logo_url ? (
            <img
              src={`${API_BASE_URL}${companySettings.logo_url.startsWith("/") ? "" : "/"}${companySettings.logo_url}`}
              alt="Logo"
              className="w-full h-full object-cover"
            />
          ) : (
            <FaLeaf className="text-white text-lg" />
          )}
        </div>
        <div
          className={`min-w-0 transition-all duration-300 origin-left ${isCollapsed ? "w-0 opacity-0 scale-0 overflow-hidden" : "w-auto opacity-100 scale-100"}`}
        >
          <h3 className="text-lg font-bold text-white tracking-tight truncate">
            {companySettings?.company_name || "AR Spices Admin"}
          </h3>
          {/* <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest whitespace-nowrap">Control Panel</p> */}
        </div>
      </div>

      {/* Nav Section */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              title={isCollapsed ? item.label : ""}
              className={`flex items-center ${isCollapsed ? "justify-center px-2" : "gap-4 px-4"} py-3.5 rounded-2xl transition-all duration-300 group ${
                isActive
                  ? "bg-green-600 text-white shadow-lg shadow-green-600/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span
                className={`text-lg transition-transform duration-300 ${!isCollapsed && !isActive ? "group-hover:scale-110" : ""}`}
              >
                {item.icon}
              </span>
              <span
                className={`font-medium text-sm tracking-wide whitespace-nowrap transition-all duration-300 origin-left ${isCollapsed ? "w-0 opacity-0 scale-0 overflow-hidden hidden" : "w-auto opacity-100 scale-100"}`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Admin Profile Section */}
      <div
        className={`mt-auto border-t border-slate-800 bg-slate-900/50 transition-all duration-300 ${isCollapsed ? "p-4" : "p-6"}`}
      >
        <div
          className={`bg-slate-800/50 rounded-2xl transition-all duration-300 ${isCollapsed ? "p-2 aspect-square flex items-center justify-center" : "p-4"} mb-4`}
        >
          <div
            className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}
          >
            <div className="w-8 h-8 rounded-full bg-green-600/20 flex items-center justify-center border border-green-500/30 flex-shrink-0">
              <span className="text-xs font-bold text-green-500">
                {admin?.name?.charAt(0) || "A"}
              </span>
            </div>
            <div
              className={`min-w-0 transition-all duration-300 origin-left ${isCollapsed ? "w-0 opacity-0 scale-0 overflow-hidden hidden" : "w-auto opacity-100 scale-100"}`}
            >
              <p className="text-xs font-bold text-white truncate">
                {admin?.name || "Administrator"}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {admin?.email}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : ""}
          className={`w-full flex items-center ${isCollapsed ? "justify-center" : "justify-center gap-3"} px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-all font-bold text-xs uppercase tracking-widest`}
        >
          <FaSignOutAlt className="flex-shrink-0" />
          <span
            className={`transition-all duration-300 origin-left ${isCollapsed ? "w-0 opacity-0 scale-0 overflow-hidden hidden" : "w-auto opacity-100 scale-100"}`}
          >
            {" "}
            Logout
          </span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
