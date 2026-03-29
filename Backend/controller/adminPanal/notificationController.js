import db from "../../db/config.js";

// Helper function to create notifications
export const createNotification = async (
  adminId = 1,
  type,
  message,
  referenceId = null,
  data = {}
) => {
  try {
    const [result] = await db.query(
      `INSERT INTO admin_notifications 
       (admin_id, type, message, reference_id, data, is_read) 
       VALUES (?, ?, ?, ?, ?, 0)`,
      [adminId, type, message, referenceId, JSON.stringify(data)]
    );
    
    return { success: true, id: result.insertId };
  } catch (error) {
    console.error("❌ Notification creation error:", error);
    return { success: false, error: error.message };
  }
};
export const getAdminNotifications = async (req, res) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let whereOrder = "";
    let whereReturn = "";

    if (type === "order") {
      whereReturn = "AND 1 = 0"; // exclude returns
    }

    if (type === "return") {
      whereOrder = "AND 1 = 0"; // exclude orders
    }

    // 🔔 MAIN QUERY
    const [notifications] = await db.query(
      `
      (
        SELECT
          o.id AS reference_id,
          'order' AS type,
          'New Order Placed' AS title,
          CONCAT('Order #', o.id, ' placed by ', u.fullname) AS message,
          u.fullname AS customer_name,
          u.email AS customer_email,
          o.total_amount,
          NULL AS return_reason,
          o.created_at
        FROM pooja_orders o
        JOIN users_register u ON u.id = o.user_id
        WHERE 1 = 1 ${whereOrder}
      )

      UNION ALL

      (
        SELECT
          r.id AS reference_id,
          'return' AS type,
          'Return Requested' AS title,
          CONCAT('Return requested for Order #', r.order_id) AS message,
          u.fullname AS customer_name,
          u.email AS customer_email,
          NULL AS total_amount,
          r.reason AS return_reason,
          r.created_at
        FROM poojaorder_returns r
        JOIN users_register u ON u.id = r.user_id
        WHERE 1 = 1 ${whereReturn}
      )

      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
      `,
      [limitNum, offset]
    );

    // 🔢 TOTAL COUNT
    const [[countResult]] = await db.query(
      `
      SELECT COUNT(*) AS total FROM (
        SELECT id FROM pooja_orders
        UNION ALL
        SELECT id FROM poojaorder_returns
      ) AS combined
      `
    );

    // ⏱ Time ago helper
    const timeAgo = (date) => {
      const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
      if (seconds < 60) return `${seconds}s ago`;
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
      return `${Math.floor(seconds / 86400)}d ago`;
    };

    res.json({
      success: true,
      notifications: notifications.map(n => ({
        ...n,
        time_ago: timeAgo(n.created_at)
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: countResult.total,
        totalPages: Math.ceil(countResult.total / limitNum)
      }
    });

  } catch (error) {
    console.error("❌ Notification error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get notification count (for badge)
export const getNotificationCount = async (req, res) => {
  try {
    const adminId = req.admin?.id || 1;
    
    const [[result]] = await db.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN type = 'order' THEN 1 ELSE 0 END) as order_count,
        SUM(CASE WHEN type = 'return' THEN 1 ELSE 0 END) as return_count
       FROM admin_notifications 
       WHERE admin_id = ? AND is_read = 0`,
      [adminId]
    );
    
    res.json({ 
      success: true, 
      count: result.total || 0,
      breakdown: {
        orders: result.order_count || 0,
        returns: result.return_count || 0
      }
    });
  } catch (error) {
    console.error("❌ Get count error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Mark notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.admin?.id || 1;
    
    const [result] = await db.query(
      `UPDATE admin_notifications 
       SET is_read = 1, read_at = CURRENT_TIMESTAMP 
       WHERE id = ? AND admin_id = ?`,
      [id, adminId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "Notification not found" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "Notification marked as read" 
    });
  } catch (error) {
    console.error("❌ Mark as read error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    const adminId = req.admin?.id || 1;
    
    const [result] = await db.query(
      `UPDATE admin_notifications 
       SET is_read = 1, read_at = CURRENT_TIMESTAMP 
       WHERE admin_id = ? AND is_read = 0`,
      [adminId]
    );
    
    res.json({ 
      success: true, 
      message: "All notifications marked as read",
      updatedCount: result.affectedRows
    });
  } catch (error) {
    console.error("❌ Mark all as read error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// Delete notification (optional)
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.admin?.id || 1;
    
    const [result] = await db.query(
      `DELETE FROM admin_notifications 
       WHERE id = ? AND admin_id = ?`,
      [id, adminId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "Notification not found" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "Notification deleted successfully" 
    });
  } catch (error) {
    console.error("❌ Delete notification error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// Delete all notifications (optional)
export const deleteAllNotifications = async (req, res) => {
  try {
    const adminId = req.admin?.id || 1;
    
    const [result] = await db.query(
      `DELETE FROM admin_notifications WHERE admin_id = ?`,
      [adminId]
    );
    
    res.json({ 
      success: true, 
      message: "All notifications deleted",
      deletedCount: result.affectedRows
    });
  } catch (error) {
    console.error("❌ Delete all notifications error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};