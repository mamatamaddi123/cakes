// controllers/productDiscountController.js
import db from '../../db/config.js';

// ✅ Helper to calculate product discount
export const calculateProductDiscount = (product) => {
  const price = parseFloat(product.price) || 0;
  const discount = parseFloat(product.discount) || 0;
  
  // Calculate discounted price if discount exists
  let discountedPrice = price;
  let discountAmount = 0;
  
  if (discount > 0 && discount <= 100) {
    discountAmount = (price * discount) / 100;
    discountedPrice = price - discountAmount;
  }
  
  return {
    original_price: price,
    current_price: discountedPrice,
    discount_percentage: discount,
    discount_amount: discountAmount,
    is_discount_valid: discount > 0
  };
};

// ✅ Get cart items with product discounts (compatible with your cart structure)
export const getCartWithProductDiscounts = async (userId) => {
  try {
    console.log(`Getting cart with discounts for user: ${userId}`);
    
    // Get all cart items including product type
    const [cartRows] = await db.query(
      `SELECT c.id AS cart_id, c.product_id, c.quantity, c.product_type
       FROM pooja_cart c
       WHERE c.user_id = ?`,
      [userId]
    );

    if (cartRows.length === 0) {
      return [];
    }

    // Separate products by type
    const regularProductIds = cartRows
      .filter(item => !item.product_type || item.product_type === 'regular')
      .map(item => item.product_id);
    
    const dealProductIds = cartRows
      .filter(item => item.product_type === 'deal')
      .map(item => item.product_id);

    let items = [];

    // Fetch regular products with their tax and discount info
    if (regularProductIds.length > 0) {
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
      
      // Calculate discounts for regular products
      regularRows.forEach(item => {
        const discountInfo = calculateProductDiscount(item);
        const price = discountInfo.current_price;
        const quantity = parseInt(item.quantity) || 1;
        const taxRate = parseFloat(item.tax_rate) || 0;
        
        const subtotal = price * quantity;
        const taxAmount = taxRate > 0 ? subtotal * (taxRate / 100) : 0;
        const productDiscountTotal = discountInfo.discount_amount * quantity;
        
        items.push({
          cart_id: item.cart_id,
          product_id: item.product_id,
          name: item.name,
          quantity: quantity,
          product_type: item.product_type,
          product_images: item.product_images,
          
          // Price details
          original_price: discountInfo.original_price,
          current_price: price,
          discount_percentage: discountInfo.discount_percentage,
          discount_amount: discountInfo.discount_amount,
          is_discount_valid: discountInfo.is_discount_valid,
          
          // Calculations
          item_price: price,
          item_subtotal: subtotal,
          product_discount_total: productDiscountTotal,
          coupon_discount: 0, // Will be populated when coupon is applied
          
          // Tax details
          tax_id: item.tax_id,
          tax_name: item.tax_name,
          tax_rate: taxRate,
          item_tax: taxAmount,
          
          // Totals
          item_total_with_tax: subtotal + taxAmount,
          item_subtotal_after_coupon: subtotal, // Will update with coupon
          item_total_with_tax_coupon: subtotal + taxAmount // Will update with coupon
        });
      });
    }

    // Fetch deal products (no discount calculation for deals)
    if (dealProductIds.length > 0) {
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
      
      dealRows.forEach(item => {
        const price = parseFloat(item.price) || 0;
        const quantity = parseInt(item.quantity) || 1;
        const subtotal = price * quantity;
        
        items.push({
          cart_id: item.cart_id,
          product_id: item.product_id,
          product_name: item.product_name,
          quantity: quantity,
          product_type: item.product_type,
          product_images: item.product_images,
          
          // Price details
          original_price: price,
          current_price: price,
          discount_percentage: parseFloat(item.discount || 0),
          discount_amount: (price * parseFloat(item.discount || 0)) / 100,
          is_discount_valid: parseFloat(item.discount || 0) > 0,
          
          // Calculations
          item_price: price,
          item_subtotal: subtotal,
          product_discount_total: 0,
          coupon_discount: 0,
          
          // Tax details
          tax_id: item.tax_id,
          tax_name: item.tax_name,
          tax_rate: 0,
          item_tax: 0,
          
          // Totals
          item_total_with_tax: subtotal,
          item_subtotal_after_coupon: subtotal,
          item_total_with_tax_coupon: subtotal
        });
      });
    }

    console.log(`Processed ${items.length} items with discounts`);
    return items;

  } catch (error) {
    console.error("getCartWithProductDiscounts error:", error);
    return [];
  }
};

export const calculateOrderSummary = async (userId, couponCode = null) => {
  try {
    // Get cart items with product discounts
    const cartItems = await getCartWithProductDiscounts(userId);
    
    if (cartItems.length === 0) {
      return {
        success: true,
        items: [],
        summary: {
          subtotal: 0,
          product_discount: 0,
          coupon_discount: 0,
          total_discount: 0,
          taxable_amount: 0,
          total_tax: 0,
          final_total: 0,
          item_count: 0
        },
        tax_breakdown: []
      };
    }
    
    // Calculate totals before coupon (only for product discounts)
    let subtotalBeforeCoupon = 0;
    let totalProductDiscount = 0;
    let originalSubtotal = 0;
    
    cartItems.forEach(item => {
      originalSubtotal += item.original_price * item.quantity;
      subtotalBeforeCoupon += item.item_subtotal;
      totalProductDiscount += item.product_discount_total;
      // DON'T calculate tax here yet - wait for coupon
    });
    
    // Apply coupon discount if available
    let couponDiscount = 0;
    let couponDetails = null;
    let couponError = null;
    
    // Initialize coupon discounts to 0
    cartItems.forEach(item => {
      item.coupon_discount = 0;
      item.item_subtotal_after_coupon = item.item_subtotal;
    });
    
    if (couponCode && couponCode.trim() !== '') {
      try {
        const [coupons] = await db.query(
          "SELECT * FROM pooja_discounts WHERE code = ? AND status = 'active' AND expires_at > NOW()",
          [couponCode.trim()]
        );
        
        if (coupons.length > 0) {
          const coupon = coupons[0];
          couponDetails = {
            id: coupon.id,
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            min_purchase: coupon.min_purchase
          };
          
          // Check minimum purchase on subtotal after product discounts
          if (subtotalBeforeCoupon >= parseFloat(coupon.min_purchase)) {
            if (coupon.type === "percentage") {
              couponDiscount = (subtotalBeforeCoupon * coupon.value) / 100;
            } else if (coupon.type === "fixed") {
              couponDiscount = coupon.value;
            }
            
            // Cap coupon discount at subtotal
            couponDiscount = Math.min(couponDiscount, subtotalBeforeCoupon);
            
            // Distribute coupon discount proportionally across products
            cartItems.forEach(item => {
              const proportion = item.item_subtotal / subtotalBeforeCoupon;
              item.coupon_discount = couponDiscount * proportion;
              item.item_subtotal_after_coupon = item.item_subtotal - item.coupon_discount;
            });
          } else {
            couponError = `Minimum purchase of ₹${coupon.min_purchase} required`;
            couponDetails.error = couponError;
          }
        } else {
          couponError = "Invalid or expired coupon code";
        }
      } catch (error) {
        console.error("Coupon validation error:", error);
        couponError = "Failed to validate coupon";
      }
    }
    
    // If coupon is invalid, reset coupon discounts
    if (couponError) {
      cartItems.forEach(item => {
        item.coupon_discount = 0;
        item.item_subtotal_after_coupon = item.item_subtotal;
      });
      couponDiscount = 0;
    }
    
    // ✅ NOW calculate tax on the price AFTER BOTH discounts
    let totalTax = 0;
    let taxableAmount = 0;
    
    cartItems.forEach(item => {
      // Calculate tax on the price after BOTH product and coupon discounts
      if (item.tax_rate > 0) {
        item.item_tax = (item.item_subtotal_after_coupon * item.tax_rate) / 100;
      } else {
        item.item_tax = 0;
      }
      
      item.item_total_with_tax = item.item_subtotal_after_coupon + item.item_tax;
      item.item_total_with_tax_coupon = item.item_total_with_tax;
      
      totalTax += item.item_tax;
      taxableAmount += item.item_subtotal_after_coupon;
    });
    
    // Calculate final totals
    const finalSubtotal = cartItems.reduce((sum, item) => sum + item.item_subtotal_after_coupon, 0);
    const finalTotal = finalSubtotal + totalTax;
    const totalDiscount = totalProductDiscount + couponDiscount;
    
    // Calculate tax breakdown
    const taxBreakdown = calculateTaxBreakdown(cartItems);
    
    return {
      success: true,
      coupon_details: couponDetails,
      coupon_error: couponError,
      items: cartItems,
      summary: {
        original_subtotal: parseFloat(originalSubtotal.toFixed(2)),
        subtotal_before_coupon: parseFloat(subtotalBeforeCoupon.toFixed(2)),
        subtotal_after_coupon: parseFloat(finalSubtotal.toFixed(2)),
        product_discount: parseFloat(totalProductDiscount.toFixed(2)),
        coupon_discount: parseFloat(couponDiscount.toFixed(2)),
        total_discount: parseFloat(totalDiscount.toFixed(2)),
        taxable_amount: parseFloat(taxableAmount.toFixed(2)), // Amount tax was calculated on
        total_tax: parseFloat(totalTax.toFixed(2)),
        final_total: parseFloat(finalTotal.toFixed(2)),
        item_count: cartItems.length
      },
      tax_breakdown: taxBreakdown
    };
    
  } catch (error) {
    console.error("calculateOrderSummary error:", error);
    return { 
      success: false, 
      error: error.message,
      items: [],
      summary: null
    };
  }
};

// ✅ Helper: calculate tax breakdown - Update to use correct taxable amount
const calculateTaxBreakdown = (items) => {
  const taxMap = new Map();

  items.forEach(item => {
    if (item.tax_rate > 0 && item.item_tax > 0) {
      const taxKey = item.tax_id || `tax_${item.tax_rate}`;
      const taxEntry = taxMap.get(taxKey) || {
        tax_id: item.tax_id,
        tax_name: item.tax_name || `Tax (${item.tax_rate}%)`,
        rate: item.tax_rate,
        amount: 0,
        taxable_amount: 0,
      };

      taxEntry.amount += item.item_tax;
      taxEntry.taxable_amount += item.item_subtotal_after_coupon; // Use price AFTER coupon

      taxMap.set(taxKey, taxEntry);
    }
  });

  return Array.from(taxMap.values());
};


// ✅ Get user orders with detailed pricing breakdown (for OrderTracking page)
export const getUserOrdersWithDetails = async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({ 
        success: false,
        error: 'User ID is required' 
      });
    }
    
    console.log(`Fetching detailed orders for user: ${userId}`);
    
    // 1. First, get all orders for this user
    const [orders] = await db.query(`
      SELECT 
        o.id,
        o.order_id,
        o.user_id,
        o.total_amount,
        o.payment_method,
        o.status,
        DATE_FORMAT(o.order_date, '%Y-%m-%d %H:%i:%s') as order_date,
        DATE_FORMAT(o.delivery_date, '%Y-%m-%d') as delivery_date,
        o.tracking_id,
        DATE_FORMAT(o.estimated_delivery, '%Y-%m-%d') as estimated_delivery,
        o.shipping_method_id,
        o.shipping_cost,
        o.discount_amount,
        o.tax_amount,
        o.subtotal,
        o.coupon_code,
        o.product_discount,
        o.shipping_method_name,
        a.id as address_id,
        a.full_name AS address_name,
        a.address,
        a.city,
        a.state,
        a.pincode AS zipCode,
        a.country,
        a.phone AS address_phone
      FROM orders o
      LEFT JOIN addresses a ON o.delivery_address_id = a.id
      WHERE o.user_id = ?
      ORDER BY o.order_date DESC
    `, [userId]);
    
    if (orders.length === 0) {
      return res.json({ 
        success: true,
        orders: [],
        message: 'No orders found for this user'
      });
    }
    
    console.log(`Found ${orders.length} orders for user ${userId}`);
    
    // 2. For each order, get detailed items with pricing
    const detailedOrders = await Promise.all(
      orders.map(async (order) => {
        try {
          // Get order items
          const [items] = await db.query(`
            SELECT 
              oi.id AS order_item_id,
              oi.product_id,
              oi.quantity,
              oi.price,
              oi.tax_amount,
              oi.tax_rate,
              oi.tax_name,
              oi.product_discount,
              oi.coupon_discount,
              oi.product_type,
              oi.original_price,
              oi.item_subtotal,
              oi.item_subtotal_after_coupon,
              oi.item_tax,
              oi.item_total_with_tax,
              COALESCE(p.product_name, dp.name) AS product_name,
              COALESCE(p.product_images, dp.product_images) AS product_images
            FROM order_items oi
            LEFT JOIN pooja_products p ON oi.product_id = p.product_id AND oi.product_type = 'regular'
            LEFT JOIN deal_products dp ON oi.product_id = dp.id AND oi.product_type = 'deal'
            WHERE oi.order_id = ?
            ORDER BY oi.id
          `, [order.id]);
          
          console.log(`Order ${order.order_id} has ${items.length} items`);
          
          // Calculate detailed summary from items
          let original_subtotal = 0;
          let total_product_discount = 0;
          let total_coupon_discount = 0;
          let total_tax_from_items = 0;
          let item_count = 0;
          
          const detailedItems = items.map(item => {
            const originalPrice = parseFloat(item.original_price) || parseFloat(item.price) || 0;
            const price = parseFloat(item.price) || 0;
            const quantity = parseInt(item.quantity) || 1;
            const productDiscount = parseFloat(item.product_discount) || 0;
            const couponDiscount = parseFloat(item.coupon_discount) || 0;
            const taxAmount = parseFloat(item.tax_amount) || 0;
            const taxRate = parseFloat(item.tax_rate) || 0;
            const itemSubtotal = parseFloat(item.item_subtotal) || 0;
            const itemSubtotalAfterCoupon = parseFloat(item.item_subtotal_after_coupon) || 0;
            const itemTotalWithTax = parseFloat(item.item_total_with_tax) || 0;
            
            const originalItemTotal = originalPrice * quantity;
            
            // Accumulate totals
            original_subtotal += originalItemTotal;
            total_product_discount += productDiscount;
            total_coupon_discount += couponDiscount;
            total_tax_from_items += taxAmount;
            item_count += 1;
            
            return {
              order_item_id: item.order_item_id,
              product_id: item.product_id,
              product_name: item.product_name,
              product_images: item.product_images,
              product_type: item.product_type,
              quantity: quantity,
              price: price,
              original_price: originalPrice,
              product_discount_amount: productDiscount,
              coupon_discount_amount: couponDiscount,
              tax_amount: taxAmount,
              tax_rate: taxRate,
              tax_name: item.tax_name,
              item_subtotal: itemSubtotal,
              item_subtotal_after_coupon: itemSubtotalAfterCoupon,
              item_total_with_tax: itemTotalWithTax,
              original_item_total: originalItemTotal
            };
          });
          
          // Calculate tax breakdown for this order
          const [taxBreakdownRows] = await db.query(`
            SELECT 
              tax_name,
              tax_rate,
              SUM(tax_amount) as tax_amount,
              SUM(item_subtotal_after_coupon) as taxable_amount
            FROM order_items 
            WHERE order_id = ? 
            AND tax_amount > 0
            GROUP BY tax_name, tax_rate
          `, [order.id]);
          
          const tax_breakdown = taxBreakdownRows.map(tax => ({
            tax_name: tax.tax_name,
            rate: parseFloat(tax.tax_rate),
            amount: parseFloat(tax.tax_amount).toFixed(2),
            taxable_amount: parseFloat(tax.taxable_amount).toFixed(2)
          }));
          
          // Calculate summary
          const subtotal_after_coupon = original_subtotal - total_product_discount - total_coupon_discount;
          const shipping_cost = parseFloat(order.shipping_cost) || 0;
          const tax_amount = parseFloat(order.tax_amount) || total_tax_from_items;
          const final_total = parseFloat(order.total_amount) || (subtotal_after_coupon + tax_amount + shipping_cost);
          const total_savings = total_product_discount + total_coupon_discount;
          
          const order_summary = {
            original_subtotal: parseFloat(original_subtotal.toFixed(2)),
            total_product_discount: parseFloat(total_product_discount.toFixed(2)),
            total_coupon_discount: parseFloat(total_coupon_discount.toFixed(2)),
            subtotal_after_coupon: parseFloat(subtotal_after_coupon.toFixed(2)),
            total_tax: parseFloat(tax_amount.toFixed(2)),
            shipping_cost: parseFloat(shipping_cost.toFixed(2)),
            final_total: parseFloat(final_total.toFixed(2)),
            item_count: item_count,
            total_savings: parseFloat(total_savings.toFixed(2))
          };
          
          // Get coupon details if coupon was used
          let coupon_details = null;
          if (order.coupon_code) {
            coupon_details = {
              code: order.coupon_code,
              discount_amount: parseFloat(order.discount_amount || total_coupon_discount).toFixed(2)
            };
          }
          
          // Get shipping details
          const shipping_details = {
            method_name: order.shipping_method_name || 'Standard Shipping',
            cost: parseFloat(shipping_cost.toFixed(2))
          };
          
          return {
            order_id: order.order_id,
            id: order.id,
            user_id: order.user_id,
            total_amount: parseFloat(order.total_amount || final_total).toFixed(2),
            payment_method: order.payment_method,
            status: order.status,
            order_date: order.order_date,
            delivery_date: order.delivery_date,
            estimated_delivery: order.estimated_delivery,
            tracking_id: order.tracking_id,
            address_id: order.address_id,
            address_name: order.address_name,
            address: order.address,
            city: order.city,
            state: order.state,
            zipCode: order.zipCode,
            country: order.country,
            address_phone: order.address_phone,
            items: detailedItems,
            order_summary: order_summary,
            tax_breakdown: tax_breakdown,
            coupon_details: coupon_details,
            shipping_details: shipping_details
          };
          
        } catch (itemError) {
          console.error(`Error processing order ${order.order_id}:`, itemError);
          // Return basic order info even if item processing fails
          return {
            order_id: order.order_id,
            id: order.id,
            user_id: order.user_id,
            total_amount: parseFloat(order.total_amount || 0).toFixed(2),
            payment_method: order.payment_method,
            status: order.status,
            order_date: order.order_date,
            tracking_id: order.tracking_id,
            address_name: order.address_name,
            address: order.address,
            city: order.city,
            state: order.state,
            zipCode: order.zipCode,
            country: order.country,
            address_phone: order.address_phone,
            items: [],
            order_summary: {
              original_subtotal: parseFloat(order.total_amount || 0).toFixed(2),
              total_product_discount: 0,
              total_coupon_discount: 0,
              subtotal_after_coupon: parseFloat(order.total_amount || 0).toFixed(2),
              total_tax: 0,
              shipping_cost: 0,
              final_total: parseFloat(order.total_amount || 0).toFixed(2),
              item_count: 0,
              total_savings: 0
            },
            tax_breakdown: [],
            coupon_details: null,
            shipping_details: {
              method_name: 'Standard Shipping',
              cost: 0
            }
          };
        }
      })
    );
    
    res.json({
      success: true,
      orders: detailedOrders,
      count: detailedOrders.length
    });
    
  } catch (error) {
    console.error('Error in getUserOrdersWithDetails:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch order details',
      message: error.message
    });
  }
};