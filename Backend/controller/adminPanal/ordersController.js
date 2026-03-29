import db from "../../db/config.js";
import { createNotification } from "../adminPanal/notificationController.js"; // Add this import

// 📌 Get All Orders with User & Address Info
export const getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT 
          o.*, 
          u.fullname AS user_name, 
          u.email AS user_email, 
          d.full_name AS address_name, 
          d.phone AS address_phone, 
          d.address, 
          d.city, 
          d.pincode
       FROM pooja_orders o
       JOIN users_register u ON o.user_id = u.id
       LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
       ORDER BY o.order_date DESC;`,
    );

    res.json(orders);
  } catch (error) {
    console.error("Get Orders Error:", error);
    res.status(500).json({ message: "Server error while fetching orders" });
  }
};

// 📌 Get Single Order by ID (with items)
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    const [[order]] = await db.query(
      `SELECT o.*, 
              u.fullname AS user_name, 
              u.email AS user_email, 
              d.full_name AS address_name, 
              d.phone AS address_phone, 
              d.address, 
              d.city, 
              d.pincode
       FROM pooja_orders o
       JOIN users_register u ON o.user_id = u.id
       LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
       WHERE o.id = ?`,
      [id],
    );

    if (!order) return res.status(404).json({ error: "Order not found" });

    const [items] = await db.query(
      `SELECT oi.*, p.product_name, p.product_images
       FROM poojaorder_items oi
       JOIN pooja_products p ON oi.product_id = p.product_id
       WHERE oi.order_id = ?`,
      [id],
    );

    res.json({ order, items });
  } catch (err) {
    console.error("Get Order By ID Error:", err);
    res.status(500).json({ error: "Failed to fetch order details" });
  }
};

export const updateOrder = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  console.log("📝 Update Order Request:", { id, status });

  const VALID_STATUSES = [
    "pending",
    "confirmed",
    "packed",
    "ready_to_ship",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];

  if (!VALID_STATUSES.includes(status)) {
    console.log("❌ Invalid status:", status);
    return res.status(400).json({ error: "Invalid order status" });
  }

  try {
    const [[order]] = await db.query(
      "SELECT id, status FROM pooja_orders WHERE id = ?",
      [id],
    );

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const oldStatus = order.status;

    // Update order status
    await db.query(
      "UPDATE pooja_orders SET status = ?, updated_at = NOW(), is_manually_updated = TRUE, manually_updated_at = NOW() WHERE id = ?",
      [status, id],
    );

    // Update timestamp column based on status
    switch (status) {
      case "confirmed":
        await db.query(
          "UPDATE pooja_orders SET confirmed_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "packed":
        await db.query(
          "UPDATE pooja_orders SET packed_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "ready_to_ship":
        await db.query(
          "UPDATE pooja_orders SET ready_to_ship_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "shipped":
        await db.query(
          "UPDATE pooja_orders SET shipped_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "out_for_delivery":
        await db.query(
          "UPDATE pooja_orders SET out_for_delivery_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "delivered":
        await db.query(
          "UPDATE pooja_orders SET delivered_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      case "cancelled":
        await db.query(
          "UPDATE pooja_orders SET cancelled_at = NOW() WHERE id = ?",
          [id],
        );
        break;
      default:
        break; // pending or other statuses have no timestamp
    }

    // Insert into order status history
    try {
      await db.query(
        `INSERT INTO pooja_order_status_history 
         (order_id, status, notes, created_by, is_manual) 
         VALUES (?, ?, ?, ?, ?)`,
        [id, status, `Manually updated from ${oldStatus} to ${status}`, 1, 1],
      );
    } catch (historyError) {
      if (
        historyError.code === "ER_BAD_FIELD_ERROR" ||
        historyError.message.includes("is_manual")
      ) {
        console.log("⚠️ is_manual column not found, inserting without it");
        await db.query(
          `INSERT INTO pooja_order_status_history 
           (order_id, status, notes, created_by) 
           VALUES (?, ?, ?, ?)`,
          [id, status, `Manually updated from ${oldStatus} to ${status}`, 1],
        );
      } else {
        throw historyError;
      }
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
      order_id: id,
      old_status: oldStatus,
      new_status: status,
      is_manual_update: true,
    });
  } catch (err) {
    console.error("❌ Update Order Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update order",
      sqlError: err.sqlMessage || err.message,
    });
  }
};

// 📌 NEW: Create order notification (call this when order is placed)
export const createOrderNotification = async (orderId) => {
  try {
    const [[order]] = await db.query(
      `SELECT o.*, u.fullname AS customer_name, u.email AS user_email 
       FROM pooja_orders o 
       JOIN users_register u ON o.user_id = u.id 
       WHERE o.id = ?`,
      [orderId],
    );

    if (!order) {
      console.error(`Order ${orderId} not found for notification`);
      return;
    }

    // Get items count
    const [[itemCount]] = await db.query(
      "SELECT COUNT(*) as count FROM poojaorder_items WHERE order_id = ?",
      [orderId],
    );

    // Create notification for new order
    await createNotification(
      1, // adminId (adjust as needed)
      "order",
      `New order #${orderId} received`,
      orderId,
      {
        customer_name: order.customer_name,
        customer_email: order.user_email,
        total_amount: parseFloat(order.total_amount || 0).toFixed(2),
        items_count: itemCount.count || 0,
        payment_method: order.payment_method || "Unknown",
        status: "pending",
      },
    );

    console.log(`📦 Notification created for order #${orderId}`);
  } catch (error) {
    console.error("❌ Order notification creation error:", error);
  }
};

// Helper: Get order items count
const getOrderItemsCount = async (orderId) => {
  try {
    const [result] = await db.query(
      "SELECT COUNT(*) as count FROM poojaorder_items WHERE order_id = ?",
      [orderId],
    );
    return result[0]?.count || 0;
  } catch (error) {
    return 0;
  }
};

// controllers/orderController.js - Add this function
export const getUserOrdersWithDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    // Fetch orders with basic info
    const [orders] = await db.query(
      `
      SELECT 
        o.id as order_id,
        o.user_id,
        o.total_amount,
        o.payment_method,
        o.status,
        o.order_date,
        o.delivery_date,
        o.tracking_id,
        o.estimated_delivery,
        o.shipping_method_id,
        o.shipping_cost,
        o.discount_amount,
        o.tax_amount,
        o.subtotal,
        o.coupon_code,
        o.product_discount,
        o.shipping_method_name,
        a.full_name AS address_name,
        a.address,
        a.city,
        'India' as country,
        a.pincode AS zipCode,
        a.phone AS address_phone
      FROM pooja_orders o
      LEFT JOIN pooja_addresses a ON o.delivery_address_id = a.id
      WHERE o.user_id = ?
      ORDER BY o.order_date DESC
    `,
      [userId],
    );

    if (orders.length === 0) {
      return res.json({
        orders: [],
        message: "No orders found for this user",
      });
    }

    // For each order, fetch items with detailed pricing
    const detailedOrders = await Promise.all(
      orders.map(async (order) => {
        // Fetch order items with detailed pricing
        const [items] = await db.query(
          `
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
            COALESCE(p.product_name, dp.name) AS product_name,
            COALESCE(p.product_images, dp.product_images) AS product_images,
            oi.original_price,
            oi.item_subtotal,
            oi.item_subtotal_after_coupon,
            oi.item_tax,
            oi.item_total_with_tax
          FROM poojaorder_items oi
          LEFT JOIN pooja_products p ON oi.product_id = p.product_id AND oi.product_type = 'regular'
          LEFT JOIN deal_products dp ON oi.product_id = dp.id AND oi.product_type = 'deal'
          WHERE oi.order_id = ?
        `,
          [order.order_id],
        );

        // Calculate order summary from items
        let original_subtotal = 0;
        let total_product_discount = 0;
        let total_coupon_discount = 0;
        let subtotal_after_coupon = 0;
        let total_tax = 0;
        let final_total = 0;

        items.forEach((item) => {
          const originalPrice =
            parseFloat(item.original_price) || parseFloat(item.price) || 0;
          const quantity = parseInt(item.quantity) || 1;
          original_subtotal += originalPrice * quantity;
          total_product_discount += parseFloat(item.product_discount) || 0;
          total_coupon_discount += parseFloat(item.coupon_discount) || 0;
          subtotal_after_coupon +=
            parseFloat(item.item_subtotal_after_coupon) ||
            originalPrice * quantity -
              (parseFloat(item.product_discount) || 0) -
              (parseFloat(item.coupon_discount) || 0);
          total_tax += parseFloat(item.tax_amount) || 0;
          final_total +=
            parseFloat(item.item_total_with_tax) ||
            originalPrice * quantity -
              (parseFloat(item.product_discount) || 0) -
              (parseFloat(item.coupon_discount) || 0) +
              (parseFloat(item.tax_amount) || 0);
        });

        // Get tax breakdown for this order
        const [taxBreakdown] = await db.query(
          `
          SELECT 
            tax_name,
            tax_rate AS rate,
            SUM(tax_amount) AS amount,
            SUM(item_subtotal_after_coupon) AS taxable_amount
          FROM poojaorder_items 
          WHERE order_id = ? AND tax_amount > 0
          GROUP BY tax_name, tax_rate
        `,
          [order.order_id],
        );

        // Build detailed order object
        return {
          ...order,
          items: items.map((item) => ({
            order_item_id: item.order_item_id,
            product_id: item.product_id,
            product_name: item.product_name,
            product_images: item.product_images,
            quantity: item.quantity,
            price: parseFloat(item.price) || 0,
            original_price:
              parseFloat(item.original_price) || parseFloat(item.price) || 0,
            product_discount_amount: parseFloat(item.product_discount) || 0,
            coupon_discount_amount: parseFloat(item.coupon_discount) || 0,
            tax_amount: parseFloat(item.tax_amount) || 0,
            tax_rate: parseFloat(item.tax_rate) || 0,
            tax_name: item.tax_name,
            item_subtotal: parseFloat(item.item_subtotal) || 0,
            item_subtotal_after_coupon:
              parseFloat(item.item_subtotal_after_coupon) || 0,
            item_total_with_tax: parseFloat(item.item_total_with_tax) || 0,
            product_type: item.product_type,
          })),
          order_summary: {
            original_subtotal: original_subtotal.toFixed(2),
            total_product_discount: total_product_discount.toFixed(2),
            total_coupon_discount: total_coupon_discount.toFixed(2),
            subtotal_after_coupon: subtotal_after_coupon.toFixed(2),
            total_tax: parseFloat(order.tax_amount || 0).toFixed(2),
            shipping_cost: parseFloat(order.shipping_cost || 0).toFixed(2),
            final_total: parseFloat(order.total_amount || 0).toFixed(2),
            item_count: items.length,
            total_savings: (
              total_product_discount + total_coupon_discount
            ).toFixed(2),
          },
          tax_breakdown: taxBreakdown.map((tax) => ({
            tax_name: tax.tax_name,
            rate: parseFloat(tax.rate),
            amount: parseFloat(tax.amount).toFixed(2),
            taxable_amount: parseFloat(tax.taxable_amount).toFixed(2),
          })),
          coupon_details: order.coupon_code
            ? {
                code: order.coupon_code,
                discount_amount: parseFloat(order.discount_amount || 0).toFixed(
                  2,
                ),
              }
            : null,
          shipping_details: {
            method_name: order.shipping_method_name || "Standard Shipping",
            cost: parseFloat(order.shipping_cost || 0).toFixed(2),
          },
        };
      }),
    );

    res.json({
      success: true,
      orders: detailedOrders,
      count: detailedOrders.length,
    });
  } catch (error) {
    console.error("Error fetching detailed orders:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch order details",
    });
  }
};
