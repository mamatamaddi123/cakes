import db from "../db/config.js";
import crypto from "crypto";

// Get asssigned orders for delivery boy
export const getAssignedOrders = async (req, res) => {
  const deliveryBoyId = req.admin.id;
  console.log("DEBUG: getAssignedOrders for deliveryBoyId:", deliveryBoyId);
  try {
    const query = `
      SELECT 
        o.*, 
        u.fullname as user_name, 
        u.phonenumber as user_phone, 
        u.email as user_email,
        d.full_name as address_name, 
        d.phone as address_phone, 
        d.address, 
        d.city, 
        d.pincode
      FROM pooja_orders o
      LEFT JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      WHERE o.delivery_boy_id = ? 
      AND o.status IN ('assigned', 'pending', 'confirmed', 'processing', 'ready_to_ship', 'shipped', 'out_for_delivery')
      ORDER BY o.order_date DESC
    `;
    const [orders] = await db.query(query, [deliveryBoyId]);
    console.log(
      `DEBUG: Found ${orders.length} orders for boy ${deliveryBoyId}`,
    );

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await db.query(
          "SELECT oi.*, p.product_name, p.product_images FROM poojaorder_items oi JOIN pooja_products p ON oi.product_id = p.product_id WHERE oi.order_id = ?",
          [order.id],
        );
        return { ...order, items };
      }),
    );

    res.json({ success: true, orders: ordersWithItems });
  } catch (error) {
    console.error("Error fetching assigned orders:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching assigned orders",
      error: error.message,
    });
  }
};

// Mark as Out for Delivery
export const markOutForDelivery = async (req, res) => {
  const { id } = req.params;
  const deliveryBoyId = req.admin.id;
  try {
    // Check if order exists and get payment method
    const [[order]] = await db.query(
      "SELECT payment_method FROM pooja_orders WHERE id = ? AND delivery_boy_id = ?",
      [id, deliveryBoyId],
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or not assigned to you",
      });
    }

    let otp = null;
    // Generate OTP for non-COD (online paid) orders
    if (order.payment_method && order.payment_method.toLowerCase() !== "cod") {
      otp = crypto.randomInt(100000, 999999).toString();
    }

    const [result] = await db.query(
      "UPDATE pooja_orders SET status = 'out_for_delivery', out_for_delivery_at = NOW(), delivery_otp = ? WHERE id = ? AND delivery_boy_id = ?",
      [otp, id, deliveryBoyId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found or not assigned to you",
      });
    }

    // History
    await db.query(
      "INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) VALUES (?, 'out_for_delivery', 'Order is out for delivery', ?)",
      [id, deliveryBoyId],
    );

    res.json({ success: true, message: "Order marked as out for delivery" });
  } catch (error) {
    console.error("Error marking out for delivery:", error);
    res.status(500).json({ success: false, message: "Error updating order" });
  }
};

// Mark as Delivered
export const markDelivered = async (req, res) => {
  const { id } = req.params;
  const { collectedAmount } = req.body;
  const deliveryBoyId = req.admin.id;

  try {
    const [[order]] = await db.query(
      "SELECT * FROM pooja_orders WHERE id = ? AND delivery_boy_id = ?",
      [id, deliveryBoyId],
    );
    if (!order)
      return res.status(404).json({
        success: false,
        message: "Order not found or not assigned to you",
      });

    // Payment validation
    if (order.payment_method === "cod") {
      if (parseFloat(collectedAmount) !== parseFloat(order.total_amount)) {
        return res.status(400).json({
          success: false,
          message: `Full amount (${order.total_amount}) must be collected for COD orders.`,
        });
      }

      await db.query(
        "UPDATE pooja_orders SET status = 'delivered', delivered_at = NOW(), collected_amount = ?, collection_status = 'collected', collected_time = NOW(), collected_by_delivery_boy_id = ? WHERE id = ?",
        [collectedAmount, deliveryBoyId, id],
      );
    } else {
      // Validate OTP for online orders if one was generated
      const { otp } = req.body;

      if (order.delivery_otp) {
        if (!otp) {
          return res.status(400).json({
            success: false,
            message: "OTP is required to complete delivery for this order.",
          });
        }
        if (otp !== order.delivery_otp) {
          return res.status(400).json({
            success: false,
            message: "Invalid OTP. Please check with customer.",
          });
        }
      }

      // Online payment already paid
      await db.query(
        "UPDATE pooja_orders SET status = 'delivered', delivered_at = NOW() WHERE id = ?",
        [id],
      );
    }

    // History
    await db.query(
      "INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) VALUES (?, 'delivered', 'Order delivered successfully', ?)",
      [id, deliveryBoyId],
    );

    res.json({ success: true, message: "Order marked as delivered" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating order" });
  }
};

// Delivery History
export const getDeliveryHistory = async (req, res) => {
  const deliveryBoyId = req.admin.id;
  try {
    const [orders] = await db.query(
      `
      SELECT 
        o.*, 
        u.fullname as user_name,
        d.full_name as address_name, 
        d.phone as address_phone, 
        d.address, 
        d.city, 
        d.pincode
      FROM pooja_orders o
      LEFT JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      WHERE o.delivery_boy_id = ? AND o.status = 'delivered'
      ORDER BY o.delivered_at DESC
    `,
      [deliveryBoyId],
    );
    res.json({ success: true, orders });
  } catch (error) {
    console.error("Error fetching delivery history:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching history",
      error: error.message,
    });
  }
};

// Get stats for delivery boy
export const getDeliveryStats = async (req, res) => {
  const deliveryBoyId = req.admin.id;
  try {
    // Today's cash collected (only COD orders)
    const [cashToday] = await db.query(
      "SELECT SUM(collected_amount) as total FROM pooja_orders WHERE delivery_boy_id = ? AND status = 'delivered' AND DATE(delivered_at) = CURDATE() AND payment_method = 'cod'",
      [deliveryBoyId],
    );

    // Total deliveries
    const [totalDeliveries] = await db.query(
      "SELECT COUNT(*) as count FROM pooja_orders WHERE delivery_boy_id = ? AND status = 'delivered'",
      [deliveryBoyId],
    );

    res.json({
      success: true,
      stats: {
        todayCash: cashToday[0].total || 0,
        totalDeliveries: totalDeliveries[0].count || 0,
      },
    });
  } catch (error) {
    console.error("Error fetching delivery stats:", error);
    res.status(500).json({ success: false, message: "Error fetching stats" });
  }
};
