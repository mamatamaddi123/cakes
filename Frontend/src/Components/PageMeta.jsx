
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { API_BASE_URL } from '../config';


const PageMeta = () => {
    const location = useLocation();
    const path = location.pathname;
    const [companyName, setCompanyName] = React.useState(localStorage.getItem('site_company_name') || "Vasmi Store");
    const [favicon, setFavicon] = React.useState(localStorage.getItem('site_favicon') || "/logo.png");
    
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/admin/settings`);
                const data = await response.json();
                if (data.success) {
                    if (data.settings?.company_name) {
                        setCompanyName(data.settings.company_name);
                        localStorage.setItem('site_company_name', data.settings.company_name);
                    }
                    if (data.settings?.logo_url) {
                        const logoUrl = `${API_BASE_URL}${data.settings.logo_url.startsWith('/') ? '' : '/'}${data.settings.logo_url}`;
                        setFavicon(logoUrl);
                        localStorage.setItem('site_favicon', logoUrl);
                    }
                }
            } catch (e) {
                console.error("Failed to load company settings for meta", e);
            }
        };
        // Refresh only if not already set, or lazily in background
        fetchSettings();
    }, []);
  
    let title = "Home";
    
    // Clean up path logic
    if (path === "/") {
      title = "Home";
    } else if (path.startsWith("/admin")) {
      const sub = path.replace("/admin/", "");
      title = "Admin - " + sub.charAt(0).toUpperCase() + sub.slice(1).replace(/-/g, " ");
    } else if (path.startsWith("/delivery-boy")) {
      const sub = path.replace("/delivery-boy/", "");
      title = "Delivery Boy - " + sub.charAt(0).toUpperCase() + sub.slice(1).replace(/-/g, " ");
    } else {
      // Generic logic for other pages
      const cleanPath = path.substring(1).split('/')[0];
      if (cleanPath) {
          title = cleanPath.charAt(0).toUpperCase() + cleanPath.slice(1).replace(/-/g, " ");
      }
    }
  
    // Specific overrides if needed
    const pageTitles = {
      '/': 'Home',
      '/login': 'Login',
      '/register': 'Register',
      '/cart': 'Shopping Cart',
      '/wishlist': 'My Wishlist',
      '/checkout-summary': 'Checkout',
      '/profile': 'My Profile',
      '/about': 'About Us',
      '/contact': 'Contact Us',
      '/admin/dashboard': 'Admin Dashboard',
      '/admin/store-billing': 'Store Billing (POS)',
    };
  
    if (pageTitles[path]) {
      title = pageTitles[path];
    }
  
    useEffect(() => {
        if (title && companyName) {
            document.title = `${title} | ${companyName}`;
        }
    }, [title, companyName]);

    return (
      <Helmet>
      <title>{title} | {companyName}</title>
        <link rel="icon" type="image/png" href={favicon} />
      </Helmet>
    );
};

export default PageMeta;
