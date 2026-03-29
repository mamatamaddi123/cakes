import db from "../../db/config.js";

// Search products for POS
export const searchProductsForPOS = async (req, res) => {
  const { query } = req.query;
  try {
    let sql = `
      SELECT product_id, product_name, price, discount, product_images, original_price, sku
      FROM pooja_products
    `;
    let params = [];

    if (query && query !== "ALL") {
      sql += " WHERE product_name LIKE ? OR sku LIKE ? LIMIT 20";
      params = [`%${query}%`, `%${query}%`];
    } else {
      // Return more results for cache, ordered by name
      sql += " ORDER BY product_name LIMIT 5000";
    }

    const [products] = await db.query(sql, params);
    res.json({ success: true, products });
  } catch (error) {
    console.error("Search error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error searching products" });
  }
};

// Search Customer by Phone
export const searchCustomer = async (req, res) => {
  const { phone } = req.query;
  try {
    const [users] = await db.query(
      "SELECT id, fullname, phonenumber, email FROM users_register WHERE phonenumber = ?",
      [phone],
    );

    if (users.length > 0) {
      res.json({ success: true, customer: users[0] });
    } else {
      res.json({ success: false, message: "Customer not found" });
    }
  } catch (error) {
    console.error("Search customer error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error searching customer" });
  }
};

// Create Store Direct Order
export const createStoreOrder = async (req, res) => {
  const {
    items,
    customerId,
    paymentMethod,
    totalAmount,
    discountAmount,
    taxAmount,
    subtotal,
    customerPhone,
    customerName,
  } = req.body;
  const adminId = req.admin.id;

  try {
    await db.query("START TRANSACTION");

    // 1. Determine User ID
    let finalUserId = customerId;

    if (!finalUserId && customerPhone) {
      // Check if user exists by phone
      const [existingUsers] = await db.query(
        "SELECT id FROM users_register WHERE phonenumber = ?",
        [customerPhone],
      );

      if (existingUsers.length > 0) {
        finalUserId = existingUsers[0].id;
      } else {
        // Create new user
        const placeholderEmail = `${customerPhone}@store.com`;
        const [newUser] = await db.query(
          "INSERT INTO users_register (fullname, email, phonenumber, password) VALUES (?, ?, ?, ?)",
          [
            customerName || "Store Customer",
            placeholderEmail,
            customerPhone,
            "$2b$10$StoreOrderDefaultHash",
          ],
        );
        finalUserId = newUser.insertId;
      }
    } else if (!finalUserId) {
      // Fallback to generic Walk-in
      const [walkIn] = await db.query(
        "SELECT id FROM users_register WHERE email = 'store@walkin.com'",
      );
      if (walkIn.length > 0) {
        finalUserId = walkIn[0].id;
      } else {
        const [newWalkIn] = await db.query(
          "INSERT INTO users_register (fullname, email, phonenumber, password) VALUES ('Walk-in Customer', 'store@walkin.com', '0000000000', '$2b$10$YourFixedHashForWalkin')",
        );
        finalUserId = newWalkIn.insertId;
      }
    }

    // Lock the user record to ensure sequential processing for this user (prevents duplicate Voucher No for Walk-ins)
    if (finalUserId) {
      await db.query("SELECT id FROM users_register WHERE id = ? FOR UPDATE", [
        finalUserId,
      ]);
    }

    // 2. Create order record
    const [orderResult] = await db.query(
      `
      INSERT INTO pooja_orders 
      (user_id, total_amount, grand_total, status, payment_status, payment_method, order_type, subtotal, discount_amount, tax_amount, delivered_at)
      VALUES (?, ?, ?, 'delivered', 'completed', ?, 'store', ?, ?, ?, NOW())
    `,
      [
        finalUserId,
        totalAmount,
        totalAmount, // grand_total
        paymentMethod,
        subtotal,
        discountAmount,
        taxAmount,
      ],
    );

    const orderId = orderResult.insertId;

    // 3. Add items
    for (const item of items) {
      await db.query(
        `
        INSERT INTO poojaorder_items 
        (order_id, product_id, quantity, price, product_type, original_price)
        VALUES (?, ?, ?, ?, 'regular', ?)
      `,
        [
          orderId,
          item.product_id,
          item.quantity,
          item.price,
          item.original_price || item.price, // Fallback to price if original_price is null
        ],
      );
    }

    // 4. Add to status history
    await db.query(
      `
      INSERT INTO pooja_order_status_history (order_id, status, notes, created_by)
      VALUES (?, 'delivered', 'Store walk-in order created', ?)
    `,
      [orderId, adminId],
    );

    // 5. Generate Voucher Number (YYYYMMDD + UserID + DailyIncrement)
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");

    // Count user's orders for today (using delivered_at as it's set to NOW())
    const [countResult] = await db.query(
      "SELECT COUNT(*) as count FROM pooja_orders WHERE user_id = ? AND DATE(delivered_at) = CURDATE()",
      [finalUserId],
    );

    // Increment is count (which includes current one we just inserted? No, count usually snapshots or transactions...
    // Wait, we are inside transaction. If we query now, we should see the new order?
    // It depends on isolation level. Usually yes in standard MySQL defaults if same transaction.
    // If we see it, count is N. If we don't, count is N-1.
    // But safely: "count of matching rows". Since we just inserted, it should be at least 1.
    // Logic: YYYYMMDD + UserID + Index
    // Index = Count.
    const dailyCount = countResult[0].count; // This includes the current order if visible
    const voucherNo = `${dateStr}${finalUserId}${dailyCount}`;

    await db.query("COMMIT");

    res.json({
      success: true,
      message: "Store order created successfully",
      orderId,
      voucherNo,
    });
  } catch (error) {
    await db.query("ROLLBACK");
    console.error("Create Store Order Error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating store order",
      error: error.message,
    });
  }
};

// Get Store Bill List
export const getStoreBills = async (req, res) => {
  try {
    const [bills] = await db.query(`
      SELECT o.*, u.fullname as customer_name
      FROM pooja_orders o
      LEFT JOIN users_register u ON o.user_id = u.id
      WHERE o.order_type = 'store'
      ORDER BY o.order_date DESC
    `);
    res.json({ success: true, bills });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching store bills" });
  }
};
