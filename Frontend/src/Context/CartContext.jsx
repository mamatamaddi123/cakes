import { API_BASE_URL } from "../config";
import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [guestCartItems, setGuestCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("guestCart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  const getUserId = () => localStorage.getItem("userId");

  // Sync guest cart back to localStorage
  useEffect(() => {
    localStorage.setItem("guestCart", JSON.stringify(guestCartItems));
  }, [guestCartItems]);

  // 🔹 Fetch Cart
  const fetchCart = async () => {
    const userId = getUserId();
    if (!userId) return;

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/cart/${userId}`);
      setCartItems(res.data.items || []);
    } catch (error) {
      toast.error("Failed to load cart");
      console.error("Failed to fetch cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Merge Guest Cart into User Cart (called after login)
  const mergeGuestCart = async (userId) => {
    if (guestCartItems.length === 0) {
      await fetchCart();
      return;
    }

    try {
      const itemsToMerge = guestCartItems.map(item => ({
        productId: item.product_id,
        quantity: item.quantity,
        size: item.size || null,
        productType: item.product_type
      }));

      await axios.post(`${API_BASE_URL}/api/cart/add`, {
        userId: parseInt(userId),
        items: itemsToMerge
      });

      setGuestCartItems([]);
      localStorage.removeItem("guestCart");
      await fetchCart();
    } catch (error) {
      console.error("Failed to merge guest cart:", error);
    }
  };

  // Listen to userId changes to merge cart if component mounts with userId
  useEffect(() => {
    const userId = getUserId();
    if (userId && guestCartItems.length > 0) {
      mergeGuestCart(userId);
    } else if (userId) {
      fetchCart();
    }
  }, []);

  // 🔹 Add to Cart
  const addToCart = async (product, quantity = 1, size = null) => {
    let productId, productName, productType;

    if (typeof product === "object" && product !== null) {
      productId = product.id || product.product_id || product.productId || product._id;
      productName = product.name || product.product_name || product.title || "Product";
      productType = product.isDealProduct ? 'deal' : 'regular';
    } else {
      productId = product;
      productName = "Product";
      productType = 'regular';
    }

    if (!productId) {
      toast.error("Invalid product: Missing product ID");
      return;
    }

    const userId = getUserId();

    if (!userId) {
      // Guest users handling
      setGuestCartItems(prev => {
        const existingIndex = prev.findIndex(item => item.product_id === productId && item.product_type === productType);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex].quantity += parseInt(quantity);
          return updated;
        } else {
          return [...prev, {
            cart_id: `guest-${Date.now()}-${productId}`, 
            product_id: parseInt(productId),
            name: productName,
            price: product.price || 0,
            discount: product.discount || 0,
            quantity: parseInt(quantity),
            product_images: product.product_images || product.image || "",
            product_type: productType,
            size: size
          }];
        }
      });
      toast.success(`${productName} added to guest cart`);
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/api/cart/add`, {
        userId: parseInt(userId),
        items: [
          {
            productId: parseInt(productId),
            quantity: parseInt(quantity),
            size: size,
            productType: productType 
          },
        ],
      });

      await fetchCart();
      toast.success(`${productName} added to cart`);
    } catch (error) {
      console.error("Failed to add to cart:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to add to cart");
    }
  };

  // 🔹 Update Quantity
  const updateQuantity = async (cartId, quantity) => {
    const userId = getUserId();
    if (!userId) {
      setGuestCartItems(prev => prev.map(item => item.cart_id === cartId ? { ...item, quantity: parseInt(quantity) } : item));
      return;
    }

    try {
      await axios.put(`${API_BASE_URL}/api/cart/update/${cartId}`, { quantity });
      await fetchCart();
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
  };

  // 🔹 Remove Item
  const removeFromCart = async (cartId) => {
    const userId = getUserId();
    if (!userId) {
      setGuestCartItems((prev) => prev.filter((item) => item.cart_id !== cartId));
      toast.success("Removed from cart");
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/api/cart/${cartId}`);

      setCartItems((prev) => prev.filter((item) => item.cart_id !== cartId));
      toast.success("Removed from cart");
    } catch (error) {
      toast.error("Failed to remove from cart");
      console.error("Failed to remove from cart:", error);
    }
  };

  // 🔹 Clear Cart
  const clearCart = async () => {
    const userId = getUserId();
    if (!userId) {
      setGuestCartItems([]);
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/api/cart/clear/${userId}`);
      setCartItems([]);
    } catch (error) {
      toast.error("Failed to clear cart");
      console.error("Failed to clear cart:", error);
    }
  };

  const currentCartItems = getUserId() ? cartItems : guestCartItems;

  return (
    <CartContext.Provider
      value={{
        cartItems: currentCartItems,
        isLoading,
        fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        mergeGuestCart,
        cartCount: currentCartItems.reduce((sum, item) => sum + item.quantity, 0),
        cartTotal: currentCartItems.reduce(
          (sum, item) => sum + item.quantity * parseFloat(item.price || 0),
          0
        ),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
