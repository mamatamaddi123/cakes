import React, { useState } from "react";
import {
  LayoutDashboard, Boxes, ShoppingCart, Users, Layers, Percent, FileText,
  Truck, CreditCard, Shield, BadgePercent, HelpCircle, RefreshCcw, Tag, MapPin,
  ChevronDown, ChevronRight
} from "lucide-react";
import { Link } from 'react-router-dom';

const Sidebar = () => {
  const [activeLink, setActiveLink] = useState("/");
  const [openDropdown, setOpenDropdown] = useState(null);

  const toggleDropdown = (group) => {
    setOpenDropdown(openDropdown === group ? null : group);
  };

  const handleLinkClick = (to) => {
    setActiveLink(to);
  };

  const menuGroups = [
    {
      label: "Dashboard",
      icon: <LayoutDashboard size={18} />,
      to: "/admin",
    },
    {
      label: "Products",
      icon: <Boxes size={18} />,
      children: [
        { to: "/admin/products", label: "Products", icon: <Boxes size={16} /> },
        { to: "/admin/brands", label: "Brands", icon: <Tag size={16} /> },
        { to: "/admin/categories", label: "Categories", icon: <BadgePercent size={16} /> },
        { to: "/admin/inventory", label: "Inventory", icon: <Layers size={16} /> },
      ],
    },
    {
      label: "Orders",
      icon: <ShoppingCart size={18} />,
      children: [
        { to: "/admin/orders", label: "All Orders", icon: <ShoppingCart size={16} /> },
        { to: "/admin/discounts", label: "Discounts", icon: <Percent size={16} /> },
        { to: "/admin/deals", label: "Deals", icon: <FileText size={16} /> },
        { to: "/admin/tax", label: "Tax", icon: <RefreshCcw size={16} /> },
      ],
    },
    {
      label: "Settings",
      icon: <Shield size={18} />,
      children: [
        { to: "/admin/shipping", label: "Shipping", icon: <Truck size={16} /> },
        { to: "/admin/payment", label: "Payment", icon: <CreditCard size={16} /> },
        { to: "/admin/security", label: "Security", icon: <Shield size={16} /> },
        { to: "/admin/pincodes", label: "Pincodes", icon: <MapPin size={16} /> },
      ],
    },
    {
      label: "Customers",
      icon: <Users size={18} />,
      to: "/admin/customers",
    },
    {
      label: "Support",
      icon: <HelpCircle size={18} />,
      to: "/admin/support",
    },
  ];

  return (
    <div className="h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white shadow-2xl border-r border-slate-700 relative">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
            <LayoutDashboard size={16} className="text-white" />
          </div>
          <h2 className="text-xl font-medium bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Admin Panel
          </h2>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1 overflow-y-auto" style={{ height: "calc(100vh - 180px)" }}>
        {menuGroups.map((group) => {
          // if has children -> dropdown
          if (group.children) {
            const isOpen = openDropdown === group.label;
            return (
              <div key={group.label}>
                <button
                  onClick={() => toggleDropdown(group.label)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all font-medium"
                >
                  <div className="flex items-center space-x-3">
                    {group.icon}
                    <span>{group.label}</span>
                  </div>
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                {isOpen && (
                  <div className="ml-8 mt-1 space-y-1">
                    {group.children.map((child) => {
                      const isActive = activeLink === child.to;
                      return (
                        <Link
                          key={child.to}
                          to={child.to}
                          onClick={() => handleLinkClick(child.to)}
                          className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                            isActive
                              ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md font-medium"
                              : "text-slate-400 hover:text-white hover:bg-slate-700/50 font-normal"
                          }`}
                        >
                          {child.icon}
                          <span>{child.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          // else simple link
          const isActive = activeLink === group.to;
          return (
            <Link
              key={group.to}
              to={group.to}
              onClick={() => handleLinkClick(group.to)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg font-medium"
                  : "text-slate-300 hover:text-white hover:bg-slate-700/50 font-medium"
              }`}
            >
              {group.icon}
              <span>{group.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
