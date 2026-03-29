import db from "../db/config.js";

export const loginOrSignup = async (req, res) => {
  const { email, mobile } = req.body;

  try {
    const [users] = await db.query(
      "SELECT * FROM users_register WHERE email = ? OR mobile = ?",
      [email, mobile],
    );

    if (users.length > 0) {
      return res
        .status(200)
        .json({ user: users[0], message: "Login successful" });
    }

    const [result] = await db.query(
      "INSERT INTO users_register (email, mobile) VALUES (?, ?)",
      [email, mobile],
    );

    const [newUser] = await db.query(
      "SELECT * FROM users_register WHERE id = ?",
      [result.insertId],
    );

    res.status(201).json({ user: newUser[0], message: "Signup successful" });
  } catch (error) {
    console.error("Login/Signup Error:", error);
    res.status(500).json({ message: "Login/Signup failed", error });
  }
};

export const addDeliveryAddress = async (req, res) => {
  const { userId, full_name, phone, address, city, pincode } = req.body;

  try {
    await db.query(
      "INSERT INTO pooja_addresses (user_id, full_name, phone, address, city, pincode) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, full_name, phone, address, city, pincode],
    );
    res.status(200).json({ message: "Address saved" });
  } catch (err) {
    console.error("Add Address Error:", err);
    res.status(500).json({ message: "Failed to save address", error: err });
  }
};

export const getDeliveryAddresses = async (req, res) => {
  const { userId } = req.params;

  try {
    const [rows] = await db.query(
      "SELECT * FROM pooja_addresses WHERE user_id = ?",
      [userId],
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error("Get Addresses Error:", err);
    res.status(500).json({ message: "Failed to fetch addresses", error: err });
  }
};

export const updateDeliveryAddress = async (req, res) => {
  const { addressId } = req.params;
  const { full_name, phone, address, city, pincode } = req.body;

  try {
    await db.query(
      "UPDATE pooja_addresses SET full_name = ?, phone = ?, address = ?, city = ?, pincode = ? WHERE id = ?",
      [full_name, phone, address, city, pincode, addressId],
    );
    res.status(200).json({ message: "Address updated" });
  } catch (err) {
    console.error("Update Address Error:", err);
    res.status(500).json({ message: "Failed to update address", error: err });
  }
};

export const deleteDeliveryAddress = async (req, res) => {
  const { addressId } = req.params;

  try {
    await db.query("DELETE FROM pooja_addresses WHERE id = ?", [addressId]);
    res.status(200).json({ message: "Address deleted" });
  } catch (err) {
    console.error("Delete Address Error:", err);
    res.status(500).json({ message: "Failed to delete address", error: err });
  }
};

export const getOrderSummary = async (req, res) => {
  const { userId } = req.params;

  try {
    // Validate userId parameter
    if (!userId || isNaN(userId)) {
      return res.status(400).json({
        message: "Invalid user ID provided",
        error: "User ID must be a valid number",
      });
    }

    console.log(`Fetching order summary for user ID: ${userId}`);

    // Check if user exists
    const [userCheck] = await db.query(
      "SELECT id FROM users_register WHERE id = ?",
      [userId],
    );

    if (userCheck.length === 0) {
      return res.status(404).json({
        message: "User not found",
        error: `No user found with ID: ${userId}`,
      });
    }

    // Check if user has any items in cart
    const [cartCount] = await db.query(
      "SELECT COUNT(*) as count FROM pooja_cart WHERE user_id = ?",
      [userId],
    );

    if (cartCount[0].count === 0) {
      return res.status(200).json({
        items: [],
        message: "User has no items in cart",
      });
    }

    // Fetch cart items with product details including images
    const [cartItems] = await db.query(
      `
  SELECT 
    c.id AS cart_id, 
    p.product_name AS name, 
    p.price, 
    c.quantity,
    p.product_id AS product_id,
    p.product_images AS images
  FROM pooja_cart c
  JOIN pooja_products p ON c.product_id = p.product_id
  WHERE c.user_id = ?
  `,
      [userId],
    );

    console.log(`Found ${cartItems.length} items in cart for user ${userId}`);

    res.status(200).json({
      items: cartItems,
      count: cartItems.length,
      message: "Order summary fetched successfully",
    });
  } catch (error) {
    console.error("Order Summary Error:", error);
    res.status(500).json({
      message: "Failed to fetch order summary",
      error: error.message,
      details: error.stack,
    });
  }
};

// In your backend order controller file
export const placeOrder = async (req, res) => {
  const {
    userId,
    payment_method,
    total_amount,
    grand_total,
    delivery_address_id,
    items,
    tax_amount,
    tax_breakdown,
    discount_amount,
    subtotal,
    coupon_code,
    product_discount,
    shipping_method_id,
    shipping_cost,
    shipping_method_name,
    delivery_charge,
    estimated_delivery_days,
    shipping_amount,
    original_subtotal,
    subtotal_after_product_discount,
    subtotal_after_coupon,
  } = req.body;

  try {
    // 1. Get cart items to validate
    const [cartItems] = await db.query(
      `
      SELECT c.*, p.price 
      FROM pooja_cart c 
      JOIN pooja_products p ON c.product_id = p.product_id 
      WHERE c.user_id = ?
      `,
      [userId],
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 2. Generate tracking ID
    const trackingId = `TRK-${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // 3. Calculate estimated delivery date (5-7 days from now)
    const estimatedDeliveryDate = new Date();
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 7);
    const formattedEstimatedDate = estimatedDeliveryDate
      .toISOString()
      .split("T")[0];

    // 4. Insert order into pooja_orders with all fields
    const [orderResult] = await db.query(
      `INSERT INTO pooja_orders 
       (user_id, delivery_address_id, total_amount, grand_total, payment_method, 
        status, tax_amount, subtotal, discount_amount, coupon_code, 
        product_discount, shipping_method_id, shipping_cost, shipping_method_name,
        delivery_charge, estimated_delivery_days, shipping_amount, tracking_id,
        estimated_delivery, original_subtotal, subtotal_after_product_discount,
        subtotal_after_coupon) 
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        delivery_address_id,
        total_amount || grand_total, // Use total_amount if provided, else grand_total
        grand_total || total_amount, // Use grand_total if provided, else total_amount
        payment_method,
        tax_amount || 0,
        subtotal || 0,
        discount_amount || 0,
        coupon_code || null,
        product_discount || 0,
        shipping_method_id || null,
        shipping_cost || 0,
        shipping_method_name || null,
        delivery_charge || 0,
        estimated_delivery_days || 5,
        shipping_amount || shipping_cost || 0,
        trackingId,
        formattedEstimatedDate,
        original_subtotal || subtotal || total_amount || 0,
        subtotal_after_product_discount || subtotal || total_amount || 0,
        subtotal_after_coupon || subtotal || total_amount || 0,
      ],
    );

    const orderId = orderResult.insertId;

    // 5. Insert order items into poojaorder_items with tax details
    for (const item of items) {
      await db.query(
        `INSERT INTO poojaorder_items 
         (order_id, product_id, quantity, price, tax_amount, tax_rate, tax_name, 
          product_discount, coupon_discount, original_price, item_subtotal,
          item_subtotal_after_coupon, item_total_with_tax) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.quantity,
          item.price || 0,
          item.tax_amount || 0,
          item.tax_rate || 0,
          item.tax_name || null,
          item.product_discount || 0,
          item.coupon_discount || 0,
          item.original_price || item.price || 0,
          item.item_subtotal || item.price * item.quantity || 0,
          item.item_subtotal_after_coupon || item.price * item.quantity || 0,
          item.item_total_with_tax ||
            item.price * item.quantity + (item.tax_amount || 0) ||
            0,
        ],
      );
    }

    // 6. Insert tax breakdown if available
    if (tax_breakdown && Array.isArray(tax_breakdown)) {
      for (const tax of tax_breakdown) {
        await db.query(
          `INSERT INTO order_tax_breakdown 
           (order_id, tax_name, rate, taxable_amount, amount) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            orderId,
            tax.tax_name || "Tax",
            tax.rate || 0,
            tax.taxable_amount || 0,
            tax.amount || 0,
          ],
        );
      }
    }

    // 7. Clear user cart
    await db.query("DELETE FROM pooja_cart WHERE user_id = ?", [userId]);

    // 8. Return complete order details
    const [orderDetails] = await db.query(
      `SELECT * FROM pooja_orders WHERE id = ?`,
      [orderId],
    );

    res.status(200).json({
      message: "Order placed successfully",
      orderId,
      trackingId,
      order: orderDetails[0],
    });
  } catch (err) {
    console.error("Place Order Error:", err);
    res.status(500).json({
      message: "Order placement failed",
      error: err.message,
      details: err.stack,
    });
  }
};

export const getOrdersByUser = async (req, res) => {
  const { userId } = req.params;

  try {
    // 1. Get orders with all pricing fields
    const [orders] = await db.query(
      `
      SELECT 
        o.id AS order_id,
        o.total_amount,
        o.tax_amount,
        o.shipping_amount,
        o.delivery_charge,
        o.grand_total,
        o.status,
        o.order_date,
        o.payment_method,
        o.discount_amount,
        o.coupon_code,
        o.product_discount,
        o.subtotal,
        o.original_subtotal,
        o.subtotal_after_product_discount,
        o.subtotal_after_coupon,
        o.total_discount,
        o.shipping_method_name,
        o.shipping_cost,
        o.tracking_id,
        o.estimated_delivery,
        o.carrier,
        o.delivery_otp,

        d.full_name AS address_name,
        d.phone AS address_phone,
        d.address,
        d.city,
        d.pincode
      FROM pooja_orders o
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      WHERE o.user_id = ?
      ORDER BY o.order_date DESC
      `,
      [userId],
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "No orders found" });
    }

    // 2. Attach items to each order
    for (const order of orders) {
      const [items] = await db.query(
        `
        SELECT 
          oi.id AS order_item_id,
          oi.product_id,
          oi.quantity,
          oi.price,
          (oi.quantity * oi.price) AS item_total,
          p.product_name,
          p.product_images
        FROM poojaorder_items oi
        JOIN pooja_products p ON oi.product_id = p.product_id
        WHERE oi.order_id = ?
        `,
        [order.order_id],
      );

      order.items = items;
    }

    res.status(200).json({ orders });
  } catch (err) {
    console.error("Get Orders Error:", err);
    res.status(500).json({
      message: "Failed to fetch orders",
      error: err.message,
    });
  }
};

export const checkPincode = async (req, res) => {
  const { pincode } = req.body;

  // Validation
  if (!pincode || pincode.toString().trim().length !== 6) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid 6-digit pincode",
    });
  }

  try {
    const [rows] = await db.query(
      `SELECT delivery_available, estimated_days 
       FROM pooja_pincode 
       WHERE pincode = ?`,
      [pincode.toString().trim()],
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Delivery information not available for this pincode",
      });
    }

    const { delivery_available, estimated_days } = rows[0];

    if (!delivery_available) {
      return res.status(200).json({
        success: true,
        available: false,
        message: "Delivery not available for this pincode",
      });
    }

    res.status(200).json({
      success: true,
      available: true,
      message: `Delivery available in ${estimated_days} day(s)`,
      estimated_days,
      pincode: pincode.toString().trim(),
    });
  } catch (error) {
    console.error("Pincode Check Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
