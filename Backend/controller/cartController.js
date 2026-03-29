import db from '../db/config.js';

import { calculateOrderSummary, getCartWithProductDiscounts } from '../controller/adminPanal/productdiscountController.js';

// Enhanced cart controller with tax calculation
export const getCart = async (req, res) => {
  const { userId } = req.params;

  // Validate userId
  if (!userId || isNaN(userId)) {
    return res.status(400).json({ 
      success: false,
      error: 'Invalid user ID' 
    });
  }

  try {
    console.log(`Fetching cart for user: ${userId}`);

    // First get all cart items
    const [cartRows] = await db.query(
      `SELECT c.id AS cart_id, c.product_id, c.quantity, c.product_type
       FROM pooja_cart c
       WHERE c.user_id = ?`,
      [userId]
    );

    console.log(`Found ${cartRows.length} cart items`);

    if (cartRows.length === 0) {
      return res.json({
        success: true,
        items: [],
        summary: { 
          subtotal: 0, 
          tax_amount: 0, 
          total: 0, 
          item_count: 0, 
          shipping: 99, 
          grand_total: 99 
        },
        tax_breakdown: []
      });
    }

    // Separate regular products and deal products
    const regularProductIds = cartRows
      .filter(item => !item.product_type || item.product_type === 'regular')
      .map(item => item.product_id);
    
    const dealProductIds = cartRows
      .filter(item => item.product_type === 'deal')
      .map(item => item.product_id);

    let items = [];
    let errors = [];

    // Fetch regular products
    if (regularProductIds.length > 0) {
      try {
        const [regularRows] = await db.query(
          `
          SELECT
            c.id AS cart_id,
            c.product_id,
            p.product_name,
            p.price,
            p.discount,
            p.product_images,
            p.tax_id,
            c.quantity,
            t.tax_name,
            t.rate AS tax_rate,
            'regular' AS product_type
          FROM pooja_cart c
          JOIN pooja_products p ON c.product_id = p.product_id
          LEFT JOIN taxes t ON p.tax_id = t.id
          WHERE c.user_id = ? AND c.product_type = 'regular'
          `,
          [userId]
        );
        items = [...items, ...regularRows];
        console.log(`Found ${regularRows.length} regular products`);
      } catch (error) {
        console.error('Error fetching regular products:', error);
        errors.push('Failed to fetch regular products');
      }
    }

    // Fetch deal products
    if (dealProductIds.length > 0) {
      try {
        const [dealRows] = await db.query(
          `
          SELECT
            c.id AS cart_id,
            c.product_id,
            dp.name AS product_name,
            dp.price,
            dp.discount,
            dp.product_images,
            NULL AS tax_id,
            c.quantity,
            NULL AS tax_name,
            0 AS tax_rate,
            'deal' AS product_type
          FROM pooja_cart c
          JOIN deal_products dp ON c.product_id = dp.id
          WHERE c.user_id = ? AND c.product_type = 'deal'
          `,
          [userId]
        );
        items = [...items, ...dealRows];
        console.log(`Found ${dealRows.length} deal products`);
      } catch (error) {
        console.error('Error fetching deal products:', error);
        errors.push('Failed to fetch deal products');
        
        // If deal products query fails, remove them from cart to avoid future errors
        await db.query(
          `DELETE FROM pooja_cart WHERE user_id = ? AND product_type = 'deal'`,
          [userId]
        );
      }
    }

    // If no items found after processing, return empty cart
    if (items.length === 0) {
      return res.json({
        success: true,
        items: [],
        summary: { 
          subtotal: 0, 
          tax_amount: 0, 
          total: 0, 
          item_count: 0, 
          shipping: 99, 
          grand_total: 99 
        },
        tax_breakdown: [],
        warnings: errors
      });
    }

    // Map items and calculate proper tax
    const processedItems = items.map(item => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      const taxRate = parseFloat(item.tax_rate) || 0;
      const discount = parseFloat(item.discount) || 0;
      
      const subtotal = price * quantity;
      const taxAmount = taxRate > 0 ? subtotal * (taxRate / 100) : 0;
      const totalWithTax = subtotal + taxAmount;

      return {
        cart_id: item.cart_id,
        product_id: item.product_id,
        product_name: item.product_name,
        price: price,
        discount: discount,
        quantity: quantity,
        product_images: item.product_images,
        product_type: item.product_type,
        tax_details: {
          tax_id: item.tax_id,
          tax_name: item.tax_name,
          tax_rate: taxRate,
          tax_amount: taxAmount,
        },
        subtotal: subtotal,
        tax_amount: taxAmount,
        total_with_tax: totalWithTax,
      };
    });

    // Calculate cart totals
    const cartTotals = processedItems.reduce(
      (totals, item) => {
        totals.subtotal += item.subtotal;
        totals.tax_amount += item.tax_amount;
        totals.total += item.total_with_tax;
        return totals;
      },
      { subtotal: 0, tax_amount: 0, total: 0 }
    );

    const response = {
      success: true,
      items: processedItems,
      summary: {
        subtotal: cartTotals.subtotal,
        tax_amount: cartTotals.tax_amount,
        total: cartTotals.total,
        item_count: processedItems.length,
        shipping: 99,
        grand_total: cartTotals.total + 99,
      },
      tax_breakdown: calculateTaxBreakdown(processedItems),
    };

    if (errors.length > 0) {
      response.warnings = errors;
    }

    console.log('Cart response prepared successfully');
    res.json(response);

  } catch (err) {
    console.error('Error fetching cart:', err.message);
    console.error('Full error:', err);
    
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch cart items',
      details: err.message 
    });
  }
};

// Helper: calculate tax breakdown
const calculateTaxBreakdown = (items) => {
  const taxMap = new Map();

  items.forEach(item => {
    const hasTax = item.tax_details.tax_id && item.tax_details.tax_rate > 0;
    if (!hasTax) return; // skip items without tax

    const taxKey = item.tax_details.tax_id;
    const taxEntry = taxMap.get(taxKey) || {
      tax_id: item.tax_details.tax_id,
      tax_name: item.tax_details.tax_name,
      rate: item.tax_details.tax_rate,
      amount: 0,
      taxable_amount: 0,
    };

    taxEntry.amount += item.tax_amount;
    taxEntry.taxable_amount += item.subtotal;

    taxMap.set(taxKey, taxEntry);
  });

  return Array.from(taxMap.values());
};



// ➕ Add to cart - FIXED response format
export const addToCart = async (req, res) => {
  const { userId, items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Items must be a non-empty array' });
  }

  try {
    const userIdNum = parseInt(userId);

    // Ensure user exists
    const [userRows] = await db.query(
      `SELECT id FROM users_register WHERE id = ?`,
      [userIdNum]
    );
    if (userRows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    for (const item of items) {
      const productIdNum = parseInt(item.productId);
      const quantity = parseInt(item.quantity);
      const productType = item.productType || 'regular'; // Default to 'regular' if not specified

      if (!productIdNum || quantity < 1) continue;

      // Insert or update
      await db.query(
        `
        INSERT INTO pooja_cart (user_id, product_id, quantity, product_type)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
        `,
        [userIdNum, productIdNum, quantity, productType]
      );
    }

    res.json({
      success: true,
      message: 'Products added to cart successfully'
    });

  } catch (err) {
    console.error("Add to cart error:", err);
    res.status(500).json({
      success: false,
      message: 'Failed to add products to cart',
      error: err.message
    });
  }
};

// ❌ Remove from cart - FIXED response format
export const removeFromCart = async (req, res) => {
  const { cartId } = req.params;
  try {
    const [result] = await db.query(
      "DELETE FROM pooja_cart WHERE id = ?",
      [cartId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Cart item not found" 
      });
    }

    res.json({ 
      success: true,
      message: "Removed from cart" 
    });
  } catch (err) {
    console.error("Remove from cart error:", err);
    res.status(500).json({ 
      success: false,
      message: "Failed to remove from cart", 
      error: err.message 
    });
  }
};

// ✏️ Update cart quantity - FIXED response format
export const updateQuantity = async (req, res) => {
  const { cartId } = req.params;
  const { quantity } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE pooja_cart SET quantity = ? WHERE id = ?",
      [quantity, cartId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    res.json({
      success: true,
      message: "Quantity updated",
    });
  } catch (err) {
    console.error("Update quantity error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update quantity",
      error: err.message,
    });
  }
};

// 🗑️ Clear cart - FIXED response format
export const clearCart = async (req, res) => {
  const { userId } = req.params;
  try {
    const [result] = await db.query(
      "DELETE FROM pooja_cart WHERE user_id = ?",
      [userId]
    );
    
    res.json({ 
      success: true,
      message: "Cart cleared", 
      deletedCount: result.affectedRows 
    });
  } catch (err) {
    console.error("Clear cart error:", err);
    res.status(500).json({ 
      success: false,
      message: "Failed to clear cart", 
      error: err.message 
    });
  }
};


// ✅ Get cart with product discounts (new endpoint)
export const getCartWithDiscounts = async (req, res) => {
  const { userId } = req.params;

  if (!userId || isNaN(userId)) {
    return res.status(400).json({ 
      success: false,
      error: 'Invalid user ID' 
    });
  }

  try {
    console.log(`Fetching cart with discounts for user: ${userId}`);
    
    const result = await calculateOrderSummary(userId);
    
    if (result.success) {
      res.json({
        success: true,
        items: result.items,
        summary: {
          ...result.summary,
          shipping: 99,
          grand_total: result.summary.final_total + 99
        },
        coupon_details: result.coupon_details,
        tax_breakdown: result.tax_breakdown,
        coupon_error: result.coupon_error
      });
    } else {
      res.status(500).json({ 
        success: false, 
        error: result.error || 'Failed to calculate cart with discounts' 
      });
    }
  } catch (error) {
    console.error("Get cart with discounts error:", error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch cart with discounts',
      details: error.message 
    });
  }
};

// ✅ Apply coupon to cart (new endpoint)
export const applyCouponToCart = async (req, res) => {
  const { userId, couponCode } = req.body;
  
  if (!userId || !couponCode) {
    return res.status(400).json({ 
      success: false, 
      error: 'User ID and coupon code are required' 
    });
  }
  
  try {
    console.log(`Applying coupon ${couponCode} to cart for user ${userId}`);
    
    const result = await calculateOrderSummary(userId, couponCode);
    
    if (result.success) {
      const response = {
        success: true,
        items: result.items,
        summary: {
          ...result.summary,
          shipping: 99,
          grand_total: result.summary.final_total + 99
        },
        tax_breakdown: result.tax_breakdown
      };
      
      if (result.coupon_details) {
        response.coupon_details = result.coupon_details;
      }
      
      if (result.coupon_error) {
        response.coupon_error = result.coupon_error;
      }
      
      res.json(response);
    } else {
      res.status(400).json({ 
        success: false, 
        error: result.error || 'Failed to apply coupon' 
      });
    }
  } catch (error) {
    console.error("Apply coupon to cart error:", error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to apply coupon',
      details: error.message 
    });
  }
};