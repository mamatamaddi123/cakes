import { API_BASE_URL } from "../config";
import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const WishlistContext = createContext();

// Export the context itself for direct use if needed
export { WishlistContext };

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const userId = localStorage.getItem("userId");

  // Fetch wishlist from API
  const fetchWishlist = async () => {
    try {
      if (!userId) return;
      const res = await axios.get(`${API_BASE_URL}/api/wish/${userId}`);
      setWishlist(res.data?.wishlist || []);
    } catch (error) {
      console.error("Error fetching wishlist", error);
    }
  };

  // Add item to wishlist
  const addToWishlist = async (item) => {
    try {
      const uid = localStorage.getItem("userId");
      if (!uid) {
        toast.error("Please login to add items to wishlist");
        return false;
      }
      
      const response = await axios.post(`${API_BASE_URL}/api/wish/wishlistadd`, {
        userId: parseInt(uid),
        items: [
          {
            productId: parseInt(item.id),
          },
        ],
      });
      
      if (response.data.success) {
        await fetchWishlist();
        toast.success("Product added to wishlist successfully!");
        return true;
      } else {
        toast.error(response.data.message || "Failed to add to wishlist");
        return false;
      }
    } catch (error) {
      console.error("Error adding to wishlist", error);
      
      let errorMessage = "Failed to add to wishlist";
      if (error.response) {
        if (error.response.data.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        }
      }
      
      toast.error(errorMessage);
      return false;
    }
  };

  // Remove item from wishlist
  const removeFromWishlist = async (productId) => {
    try {
      const wishlistItem =
        wishlist.find((item) => item.product_id === productId) ||
        wishlist.find((item) => item.id === productId);
      if (!wishlistItem) {
        toast.error("Item not found in wishlist");
        return;
      }
      
      const response = await axios.delete(`${API_BASE_URL}/api/wish/remove/${wishlistItem.id}`);
      
      if (response.data.success) {
        setWishlist((prev) => prev.filter((item) => 
          item.id !== wishlistItem.id && item.product_id !== productId
        ));
        toast.success("Item removed from wishlist");
      } else {
        toast.error(response.data.message || "Failed to remove from wishlist");
      }
    } catch (error) {
      console.error("Error removing from wishlist", error);
      
      let errorMessage = "Failed to remove from wishlist";
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      }
      toast.error(errorMessage);
    }
  };

  // Check if product is in wishlist
  const isInWishlist = (productId) => {
    return (
      Array.isArray(wishlist) &&
      wishlist.some((item) => item.product_id === productId || item.id === productId)
    );
  };

  useEffect(() => {
    if (userId) fetchWishlist();
  }, [userId]);

  const value = {
    wishlist, 
    wishlistItems: wishlist,
    addToWishlist, 
    removeFromWishlist,
    isInWishlist,
    fetchWishlist
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

// Default export for the provider
export default WishlistProvider;
