import db from "../db/config.js";
import { createNotification } from "../controller/adminPanal/notificationController.js"; // Add this import

export const createReturn = async (req, res) => {
  const {
    order_id,
    user_id,
    reason,
    item_condition,
    details,
    images,
    refund_method,
    pickup_date,
    pickup_slot
  } = req.body;

  try {
    // First, get order and user details for notification
    const [[order]] = await db.query(
      `SELECT o.*, u.fullname AS customer_name, u.email AS user_email
       FROM pooja_orders o 
       JOIN users_register u ON o.user_id = u.id 
       WHERE o.id = ?`,
      [order_id]
    );

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        error: "Order not found" 
      });
    }

    // Create return request
    const [result] = await db.query(
      `INSERT INTO poojaorder_returns 
       (order_id, user_id, reason, item_condition, details, images, refund_method, pickup_date, pickup_slot, return_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        order_id,
        user_id,
        reason,
        item_condition,
        details,
        JSON.stringify(images || []),
        refund_method,
        pickup_date,
        pickup_slot
      ]
    );

    const returnId = result.insertId;

    // Create notification for new return request
    await createNotification(
      1,
      'return',
      `New return request #${returnId} received`,
      returnId,
      {
        customer_name: order.customer_name,
        customer_email: order.user_email,
        order_id: order_id,
        return_reason: reason,
        refund_method: refund_method,
        status: 'pending'
      }
    );

    res.status(201).json({
      success: true,
      message: "Return request created successfully",
      returnId: returnId
    });
  } catch (error) {
    console.error("❌ Create Return Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get all return requests
 */
export const getAllReturns = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, o.total_amount, u.fullname AS customer_name 
      FROM poojaorder_returns r
      JOIN pooja_orders o ON r.order_id = o.id
      JOIN users_register u ON r.user_id = u.id
      ORDER BY r.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("❌ Get All Returns Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get a single return by ID
 */
export const getReturnById = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, o.total_amount, u.fullname AS customer_name 
      FROM poojaorder_returns r
      JOIN pooja_orders o ON r.order_id = o.id
      JOIN users_register u ON r.user_id = u.id
      WHERE r.id = ?
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Return not found" });
    }
    
    // Parse images if they exist
    const returnData = rows[0];
    if (returnData.images) {
      returnData.images = JSON.parse(returnData.images);
    }
    
    res.json({ success: true, data: returnData });
  } catch (error) {
    console.error("❌ Get Return By ID Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Update a return (status or details) with notification
 */
export const updateReturn = async (req, res) => {
  const {
    reason,
    item_condition,
    details,
    images,
    refund_method,
    pickup_date,
    pickup_slot,
    return_status
  } = req.body;

  try {
    // Get current return details
    const [[currentReturn]] = await db.query(
      `SELECT r.*, o.id as order_id, u.fullname AS customer_name 
       FROM poojaorder_returns r
       JOIN pooja_orders o ON r.order_id = o.id
       JOIN users_register u ON r.user_id = u.id
       WHERE r.id = ?`,
      [req.params.id]
    );

    if (!currentReturn) {
      return res.status(404).json({ success: false, message: "Return not found" });
    }

    const oldStatus = currentReturn.return_status;

    // Update the return
    const [result] = await db.query(
      `UPDATE poojaorder_returns 
       SET reason = ?, item_condition = ?, details = ?, images = ?, refund_method = ?, 
           pickup_date = ?, pickup_slot = ?, return_status = ?
       WHERE id = ?`,
      [
        reason,
        item_condition,
        details,
        JSON.stringify(images || []),
        refund_method,
        pickup_date,
        pickup_slot,
        return_status,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Return not found" });
    }

    // Create notification if status changed
    if (return_status && return_status !== oldStatus) {
      await createNotification(
        1,
        'return',
        `Return request #${req.params.id} status updated to ${return_status}`,
        req.params.id,
        {
          customer_name: currentReturn.customer_name,
          order_id: currentReturn.order_id,
          old_status: oldStatus,
          new_status: return_status,
          reason: currentReturn.reason
        }
      );
    }

    res.json({ success: true, message: "Return updated successfully" });
  } catch (error) {
    console.error("❌ Update Return Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Delete a return request
 */
export const deleteReturn = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM poojaorder_returns WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Return not found" });
    }
    res.json({ success: true, message: "Return deleted successfully" });
  } catch (error) {
    console.error("❌ Delete Return Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};