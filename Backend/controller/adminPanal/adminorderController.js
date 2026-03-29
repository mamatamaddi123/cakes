import db from "../../db/config.js";

// 📌 Get All Orders for Admin Dashboard
export const getAllOrdersForAdmin = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT 
        o.*, 
        u.fullname AS user_name, 
        u.email AS user_email, 
        u.phone AS user_phone,
        d.full_name AS address_name, 
        d.phone AS address_phone, 
        d.address, 
        d.city, 
        d.state,
        d.pincode,
        s.tracking_number,
        s.carrier,
        s.service,
        s.estimated_delivery,
        s.actual_delivery,
        dboy.name as delivery_boy_name
      FROM pooja_orders o
      LEFT JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      LEFT JOIN pooja_order_shipping s ON o.id = s.order_id
      LEFT JOIN admins dboy ON o.delivery_boy_id = dboy.id
      ORDER BY o.order_date DESC
    `);

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await db.query(
          `SELECT oi.*, p.product_name, p.product_images, p.return_option
           FROM poojaorder_items oi
           JOIN pooja_products p ON oi.product_id = p.product_id
           WHERE oi.order_id = ?`,
          [order.id],
        );

        return {
          ...order,
          items: items || [],
        };
      }),
    );

    res.json({
      success: true,
      orders: ordersWithItems,
      count: ordersWithItems.length,
    });
  } catch (error) {
    console.error("Get All Orders Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching orders",
      error: error.message,
    });
  }
};

// 📌 Get Single Order by ID for Admin
export const getOrderByIdForAdmin = async (req, res) => {
  const { id } = req.params;
  try {
    const [[order]] = await db.query(
      `
      SELECT o.*, 
             u.fullname AS user_name, 
             u.email AS user_email, 
             u.phone AS user_phone,
             d.full_name AS address_name, 
             d.phone AS address_phone, 
             d.address, 
             d.city, 
             d.state,
             d.pincode,
             s.tracking_number,
             s.carrier,
             s.service,
             s.weight,
             s.dimensions,
             s.estimated_delivery,
             s.actual_delivery,
             s.delivery_notes,
             dboy.name as delivery_boy_name,
             dboy.email as delivery_boy_email
      FROM pooja_orders o
      LEFT JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      LEFT JOIN pooja_order_shipping s ON o.id = s.order_id
      LEFT JOIN admins dboy ON o.delivery_boy_id = dboy.id
      WHERE o.id = ?`,
      [id],
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    const [items] = await db.query(
      `SELECT oi.*, p.product_name, p.product_images, p.return_option
       FROM poojaorder_items oi
       JOIN pooja_products p ON oi.product_id = p.product_id
       WHERE oi.order_id = ?`,
      [id],
    );

    const [statusHistory] = await db.query(
      `SELECT h.*, u.fullname as updated_by_name
       FROM pooja_order_status_history h
       LEFT JOIN users_register u ON h.created_by = u.id
       WHERE h.order_id = ?
       ORDER BY h.created_at DESC`,
      [id],
    );

    res.json({
      success: true,
      order,
      items: items || [],
      statusHistory: statusHistory || [],
    });
  } catch (err) {
    console.error("Get Order By ID Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch order details",
    });
  }
};

// 📌 Assign Delivery Boy (Admin)
export const assignDeliveryBoy = async (req, res) => {
  const { id } = req.params;
  const { deliveryBoyId } = req.body;

  try {
    const [[order]] = await db.query(
      "SELECT status FROM pooja_orders WHERE id = ?",
      [id],
    );
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    // Generate Tracking ID if not exists
    const trackingId = `TRK-${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    // Update order with delivery boy assignment and tracking ID
    await db.query(
      "UPDATE pooja_orders SET delivery_boy_id = ?, updated_at = NOW(), tracking_id = IF(tracking_id IS NULL, ?, tracking_id) WHERE id = ?",
      [deliveryBoyId, trackingId, id],
    );

    // Initial shipping info entry if not exists
    await db.query(
      `
      INSERT IGNORE INTO pooja_order_shipping (order_id, tracking_number, carrier) 
      SELECT ?, ?, 'Vasmi Logistics' 
      FROM DUAL
      WHERE NOT EXISTS (SELECT 1 FROM pooja_order_shipping WHERE order_id = ?)
    `,
      [id, trackingId, id],
    );

    // Add to history
    await db.query(
      "INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) VALUES (?, 'assigned', ?, ?)",
      [
        id,
        `Assigned to delivery boy (ID: ${deliveryBoyId}). Tracking Generated.`,
        req.admin?.id || 1,
      ],
    );

    res.json({ success: true, message: "Delivery boy assigned successfully" });
  } catch (err) {
    console.error("Assign Delivery Boy Error:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to assign delivery boy" });
  }
};

// 📌 Update Order Status (Admin)
export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status, notes, tracking_number, carrier, estimated_delivery } =
    req.body;

  const validStatuses = [
    "pending",
    "confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "returned",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid order status",
    });
  }

  try {
    // Start transaction
    await db.query("START TRANSACTION");

    // Get current order
    const [[order]] = await db.query(
      `SELECT o.*, u.fullname AS customer_name, u.id as user_id
       FROM pooja_orders o 
       JOIN users_register u ON o.user_id = u.id 
       WHERE o.id = ?`,
      [id],
    );

    if (!order) {
      await db.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    const oldStatus = order.status;

    // Update order status
    let updateQuery = "UPDATE pooja_orders SET status = ?, updated_at = NOW()";
    const updateParams = [status, id];

    if (status === "shipped") {
      updateQuery += ", shipped_at = NOW()";
    }

    if (status === "delivered") {
      updateQuery += ", delivered_at = NOW()";
    }

    updateQuery += " WHERE id = ?";

    const [result] = await db.query(updateQuery, updateParams);

    if (result.affectedRows === 0) {
      await db.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    // Add to status history
    await db.query(
      `INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) 
       VALUES (?, ?, ?, ?)`,
      [
        id,
        status,
        notes || `Status changed from ${oldStatus} to ${status}`,
        req.user?.id || 1,
      ],
    );

    // Handle shipping info
    if (status === "shipped" || status === "out_for_delivery") {
      const [[existingShipping]] = await db.query(
        "SELECT id FROM pooja_order_shipping WHERE order_id = ?",
        [id],
      );

      if (existingShipping) {
        await db.query(
          `UPDATE pooja_order_shipping 
           SET tracking_number = ?, carrier = ?, estimated_delivery = ?, updated_at = NOW()
           WHERE order_id = ?`,
          [
            tracking_number || null,
            carrier || null,
            estimated_delivery || null,
            id,
          ],
        );
      } else {
        await db.query(
          `INSERT INTO pooja_order_shipping 
           (order_id, tracking_number, carrier, estimated_delivery) 
           VALUES (?, ?, ?, ?)`,
          [
            id,
            tracking_number || null,
            carrier || null,
            estimated_delivery || null,
          ],
        );
      }
    }

    await db.query("COMMIT");

    res.json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (err) {
    await db.query("ROLLBACK");
    console.error("Update Order Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update order",
    });
  }
};

// 📌 Get Dashboard Statistics
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    // Today's orders count
    const [[todayOrdersResult]] = await db.query(
      `SELECT COUNT(*) as count FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ?`,
      [today, todayEnd],
    );

    // Today's revenue
    const [[todayRevenueResult]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as revenue FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ? AND status != 'cancelled'`,
      [today, todayEnd],
    );

    // Status counts for today
    const [statusCounts] = await db.query(
      `SELECT 
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing,
        SUM(CASE WHEN status = 'ready_to_ship' THEN 1 ELSE 0 END) as ready_to_ship,
        SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) as shipped,
        SUM(CASE WHEN status = 'out_for_delivery' THEN 1 ELSE 0 END) as out_for_delivery,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as returned
       FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ?`,
      [today, todayEnd],
    );

    // Total revenue
    const [[totalRevenueResult]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as total_revenue 
       FROM pooja_orders WHERE status != 'cancelled'`,
    );

    // Monthly revenue (current month)
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const [[monthlyRevenueResult]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as monthly_revenue 
       FROM pooja_orders 
       WHERE order_date >= ? AND status != 'cancelled'`,
      [monthStart],
    );

    // Recent orders (last 2 hours)
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const [[newOrdersResult]] = await db.query(
      `SELECT COUNT(*) as count FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ?`,
      [twoHoursAgo, todayEnd],
    );

    // Top products
    const [topProducts] = await db.query(`
      SELECT 
        p.product_id,
        p.product_name,
        COUNT(oi.id) as sales_count,
        SUM(oi.quantity) as total_quantity,
        SUM(oi.price * oi.quantity) as total_revenue
      FROM poojaorder_items oi
      JOIN pooja_products p ON oi.product_id = p.product_id
      JOIN pooja_orders o ON oi.order_id = o.id
      WHERE o.order_date >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY p.product_id, p.product_name
      ORDER BY sales_count DESC
      LIMIT 5
    `);

    // Yesterday comparison
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStart = new Date(yesterday);
    yesterdayStart.setHours(0, 0, 0, 0);
    const yesterdayEnd = new Date(yesterday);
    yesterdayEnd.setHours(23, 59, 59, 999);

    const [[yesterdayRevenueResult]] = await db.query(
      `SELECT COALESCE(SUM(total_amount), 0) as revenue FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ? AND status != 'cancelled'`,
      [yesterdayStart, yesterdayEnd],
    );

    const yesterdayRevenue = yesterdayRevenueResult.revenue || 0;
    const todayRevenue = todayRevenueResult.revenue || 0;
    const revenueComparison =
      yesterdayRevenue > 0
        ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100
        : todayRevenue > 0
          ? 100
          : 0;

    // Average order value
    const [[avgOrderValueResult]] = await db.query(
      `SELECT COALESCE(AVG(total_amount), 0) as avg_value 
       FROM pooja_orders 
       WHERE order_date >= ? AND order_date <= ? AND status != 'cancelled'`,
      [today, todayEnd],
    );

    // Online and Store revenue breakdown
    const [[revenueBreakdown]] = await db.query(
      `SELECT 
        SUM(CASE WHEN order_type = 'store' THEN total_amount ELSE 0 END) as store_revenue,
        SUM(CASE WHEN order_type = 'online' OR order_type IS NULL THEN total_amount ELSE 0 END) as online_revenue
       FROM pooja_orders WHERE status != 'cancelled'`,
    );

    res.json({
      success: true,
      stats: {
        todayOrders: todayOrdersResult.count || 0,
        todayRevenue: todayRevenue,
        todayNewOrders: newOrdersResult.count || 0,
        todayPendingOrders: statusCounts[0]?.pending || 0,
        todayConfirmedOrders: statusCounts[0]?.confirmed || 0,
        todayProcessingOrders: statusCounts[0]?.processing || 0,
        todayReadyToShipOrders: statusCounts[0]?.ready_to_ship || 0,
        todayShippedOrders: statusCounts[0]?.shipped || 0,
        todayOutForDeliveryOrders: statusCounts[0]?.out_for_delivery || 0,
        todayDeliveredOrders: statusCounts[0]?.delivered || 0,
        todayCancelledOrders: statusCounts[0]?.cancelled || 0,
        todayReturnedOrders: statusCounts[0]?.returned || 0,
        totalRevenue: totalRevenueResult.total_revenue || 0,
        monthlyRevenue: monthlyRevenueResult.monthly_revenue || 0,
        revenueComparison: revenueComparison.toFixed(2),
        avgOrderValue: parseFloat(avgOrderValueResult.avg_value || 0).toFixed(
          2,
        ),
        topProducts: topProducts || [],
        storeRevenue: revenueBreakdown.store_revenue || 0,
        onlineRevenue: revenueBreakdown.online_revenue || 0,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
      error: "Failed to fetch stats",
    });
  }
};

// 📌 Get New Orders (Last 2 Hours)
export const getNewOrders = async (req, res) => {
  try {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

    const [orders] = await db.query(
      `
      SELECT 
        o.*, 
        u.fullname AS user_name, 
        u.email AS user_email,
        u.phone AS user_phone
      FROM pooja_orders o
      JOIN users_register u ON o.user_id = u.id
      WHERE o.order_date >= ?
      ORDER BY o.order_date DESC
    `,
      [twoHoursAgo],
    );

    // Get items for each new order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await db.query(
          `SELECT oi.*, p.product_name, p.product_images
           FROM poojaorder_items oi
           JOIN pooja_products p ON oi.product_id = p.product_id
           WHERE oi.order_id = ?`,
          [order.id],
        );

        return {
          ...order,
          items: items || [],
          isNew: true,
        };
      }),
    );

    res.json({
      success: true,
      orders: ordersWithItems,
      count: ordersWithItems.length,
      timestamp: new Date().toISOString(),
      twoHoursAgo: twoHoursAgo.toISOString(),
    });
  } catch (error) {
    console.error("Get New Orders Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching new orders",
    });
  }
};

// 📌 Get Orders by Status
export const getOrdersByStatus = async (req, res) => {
  const { status } = req.params;

  const validStatuses = [
    "pending",
    "confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "returned",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid order status",
    });
  }

  try {
    const [orders] = await db.query(
      `
      SELECT 
        o.*, 
        u.fullname AS user_name, 
        u.email AS user_email, 
        u.phone AS user_phone,
        d.full_name AS address_name, 
        d.phone AS address_phone, 
        d.address, 
        d.city, 
        d.state,
        d.pincode,
        s.tracking_number,
        s.carrier,
        s.service,
        s.estimated_delivery,
        s.actual_delivery
      FROM pooja_orders o
      JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      LEFT JOIN pooja_order_shipping s ON o.id = s.order_id
      WHERE o.status = ?
      ORDER BY o.order_date DESC
    `,
      [status],
    );

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await db.query(
          `SELECT oi.*, p.product_name, p.product_images, p.return_option
           FROM poojaorder_items oi
           JOIN pooja_products p ON oi.product_id = p.product_id
           WHERE oi.order_id = ?`,
          [order.id],
        );

        return {
          ...order,
          items: items || [],
        };
      }),
    );

    res.json({
      success: true,
      orders: ordersWithItems,
      count: ordersWithItems.length,
      status: status,
    });
  } catch (error) {
    console.error("Get Orders By Status Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching orders",
      error: error.message,
    });
  }
};

// 📌 Bulk Update Order Status
export const bulkUpdateOrderStatus = async (req, res) => {
  const { orderIds, status, notes } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    return res.status(400).json({
      success: false,
      error: "No order IDs provided",
    });
  }

  const validStatuses = [
    "pending",
    "confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "returned",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid order status",
    });
  }

  try {
    await db.query("START TRANSACTION");

    const results = [];

    for (const orderId of orderIds) {
      try {
        // Get current order
        const [[order]] = await db.query(
          `SELECT o.*, u.fullname AS customer_name 
           FROM pooja_orders o 
           JOIN users_register u ON o.user_id = u.id 
           WHERE o.id = ?`,
          [orderId],
        );

        if (!order) {
          results.push({ orderId, success: false, error: "Order not found" });
          continue;
        }

        const oldStatus = order.status;

        // Update order status
        let updateQuery =
          "UPDATE pooja_orders SET status = ?, updated_at = NOW()";
        const updateParams = [status];

        if (status === "shipped") {
          updateQuery += ", shipped_at = NOW()";
        }

        if (status === "delivered") {
          updateQuery += ", delivered_at = NOW()";
        }

        updateQuery += " WHERE id = ?";
        updateParams.push(orderId);

        const [result] = await db.query(updateQuery, updateParams);

        if (result.affectedRows === 0) {
          results.push({ orderId, success: false, error: "Order not found" });
          continue;
        }

        // Add to status history
        await db.query(
          `INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) 
           VALUES (?, ?, ?, ?)`,
          [
            orderId,
            status,
            notes || `Status changed from ${oldStatus} to ${status}`,
            req.user?.id || 1,
          ],
        );

        results.push({
          orderId,
          success: true,
          message: "Order status updated",
        });
      } catch (err) {
        results.push({ orderId, success: false, error: err.message });
      }
    }

    await db.query("COMMIT");

    const successful = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    res.json({
      success: true,
      message: `Updated ${successful} orders successfully, ${failed} failed`,
      results: results,
    });
  } catch (err) {
    await db.query("ROLLBACK");
    console.error("Bulk Update Order Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update orders",
    });
  }
};

// 📌 Get Order Status Timeline
export const getOrderStatusTimeline = async (req, res) => {
  const { id } = req.params;

  try {
    // Get order basic info
    const [[order]] = await db.query(
      `
      SELECT o.*, u.fullname AS customer_name, u.email AS customer_email
      FROM pooja_orders o
      JOIN users_register u ON o.user_id = u.id
      WHERE o.id = ?
    `,
      [id],
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    // Get status history
    const [statusHistory] = await db.query(
      `
      SELECT 
        h.*,
        u.fullname as updated_by_name,
        CASE 
          WHEN h.status = 'pending' THEN 1
          WHEN h.status = 'confirmed' THEN 2
          WHEN h.status = 'processing' THEN 3
          WHEN h.status = 'ready_to_ship' THEN 4
          WHEN h.status = 'shipped' THEN 5
          WHEN h.status = 'out_for_delivery' THEN 6
          WHEN h.status = 'delivered' THEN 7
          WHEN h.status = 'cancelled' THEN 8
          WHEN h.status = 'returned' THEN 9
          ELSE 0
        END as status_order
      FROM pooja_order_status_history h
      LEFT JOIN users_register u ON h.created_by = u.id
      WHERE h.order_id = ?
      ORDER BY h.created_at ASC
    `,
      [id],
    );

    // Define status flow
    const statusFlow = [
      {
        status: "pending",
        label: "Order Placed",
        description: "Customer has placed the order",
        icon: "shopping-bag",
      },
      {
        status: "confirmed",
        label: "Order Confirmed",
        description: "Order has been confirmed",
        icon: "check-circle",
      },
      {
        status: "processing",
        label: "Processing",
        description: "Order is being processed",
        icon: "package",
      },
      {
        status: "ready_to_ship",
        label: "Ready to Ship",
        description: "Order is packed and ready",
        icon: "truck",
      },
      {
        status: "shipped",
        label: "Shipped",
        description: "Order has been shipped",
        icon: "package-check",
      },
      {
        status: "out_for_delivery",
        label: "Out for Delivery",
        description: "Order is out for delivery",
        icon: "truck-delivery",
      },
      {
        status: "delivered",
        label: "Delivered",
        description: "Order has been delivered",
        icon: "check-circle",
      },
      {
        status: "cancelled",
        label: "Cancelled",
        description: "Order has been cancelled",
        icon: "x-circle",
      },
      {
        status: "returned",
        label: "Returned",
        description: "Order has been returned",
        icon: "refresh-ccw",
      },
    ];

    // Mark current and completed statuses
    const timeline = statusFlow.map((statusItem) => {
      const historyItem = statusHistory.find(
        (h) => h.status === statusItem.status,
      );
      const isCurrent = order.status === statusItem.status;
      const isCompleted = statusHistory.some((h) => {
        const statusOrder = {
          pending: 1,
          confirmed: 2,
          processing: 3,
          ready_to_ship: 4,
          shipped: 5,
          out_for_delivery: 6,
          delivered: 7,
          cancelled: 8,
          returned: 9,
        };
        return statusOrder[h.status] >= statusOrder[statusItem.status];
      });

      return {
        ...statusItem,
        completed: isCompleted,
        current: isCurrent,
        timestamp: historyItem?.created_at || null,
        updatedBy: historyItem?.updated_by_name || null,
        notes: historyItem?.notes || null,
      };
    });

    res.json({
      success: true,
      order: {
        id: order.id,
        orderId: order.order_id,
        customerName: order.customer_name,
        totalAmount: order.total_amount,
        currentStatus: order.status,
      },
      timeline: timeline,
      history: statusHistory,
    });
  } catch (error) {
    console.error("Get Order Timeline Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching order timeline",
    });
  }
};

// 📌 Get Today's Orders by Status
export const getTodayOrdersByStatus = async (req, res) => {
  const { status } = req.params;

  const validStatuses = [
    "pending",
    "confirmed",
    "processing",
    "ready_to_ship",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
    "returned",
    "all",
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid order status",
    });
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    let query = `
      SELECT 
        o.*, 
        u.fullname AS user_name, 
        u.email AS user_email, 
        u.phone AS user_phone,
        d.full_name AS address_name, 
        d.phone AS address_phone, 
        d.address, 
        d.city, 
        d.state,
        d.pincode,
        s.tracking_number,
        s.carrier,
        s.service,
        s.estimated_delivery,
        s.actual_delivery
      FROM pooja_orders o
      JOIN users_register u ON o.user_id = u.id
      LEFT JOIN pooja_addresses d ON o.delivery_address_id = d.id
      LEFT JOIN pooja_order_shipping s ON o.id = s.order_id
      WHERE o.order_date >= ? AND o.order_date <= ?
    `;

    const params = [today, todayEnd];

    if (status !== "all") {
      query += ` AND o.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY o.order_date DESC`;

    const [orders] = await db.query(query, params);

    // Get items for each order
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const [items] = await db.query(
          `SELECT oi.*, p.product_name, p.product_images, p.return_option
           FROM poojaorder_items oi
           JOIN pooja_products p ON oi.product_id = p.product_id
           WHERE oi.order_id = ?`,
          [order.id],
        );

        return {
          ...order,
          items: items || [],
        };
      }),
    );

    res.json({
      success: true,
      orders: ordersWithItems,
      count: ordersWithItems.length,
      status: status,
      date: today.toISOString().split("T")[0],
    });
  } catch (error) {
    console.error("Get Today's Orders Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching today's orders",
      error: error.message,
    });
  }
};

// 📌 Get Order Workflow Status
export const getOrderWorkflow = async (req, res) => {
  try {
    const workflow = [
      {
        status: "pending",
        label: "Order Placed",
        description: "Customer has placed the order",
        icon: "shopping-bag",
        timeField: "order_date",
        autoTime: "5 minutes",
        action: "Confirm Order",
      },
      {
        status: "confirmed",
        label: "Order Confirmed",
        description: "Order has been confirmed",
        icon: "check-circle",
        timeField: "confirmed_at",
        autoTime: "10 minutes",
        action: "Start Processing",
      },
      {
        status: "processing",
        label: "Processing",
        description: "Order is being processed",
        icon: "package",
        timeField: "processing_at",
        autoTime: "15 minutes",
        action: "Ready to Ship",
      },
      {
        status: "ready_to_ship",
        label: "Ready to Ship",
        description: "Order is packed and ready",
        icon: "truck",
        timeField: "ready_to_ship_at",
        autoTime: "5 minutes",
        action: "Mark as Shipped",
      },
      {
        status: "shipped",
        label: "Shipped",
        description: "Order has been shipped",
        icon: "package-check",
        timeField: "shipped_at",
        autoTime: "1 day",
        action: "Out for Delivery",
      },
      {
        status: "out_for_delivery",
        label: "Out for Delivery",
        description: "Order is out for delivery",
        icon: "truck-delivery",
        timeField: "out_for_delivery_at",
        autoTime: "2 hours",
        action: "Mark as Delivered",
      },
      {
        status: "delivered",
        label: "Delivered",
        description: "Order has been delivered",
        icon: "home",
        timeField: "delivered_at",
        autoTime: "Completed",
        action: null,
      },
    ];

    // Get counts for each status
    const statusCounts = {};
    for (const step of workflow) {
      const [[countResult]] = await db.query(
        `SELECT COUNT(*) as count FROM pooja_orders WHERE status = ?`,
        [step.status],
      );
      statusCounts[step.status] = countResult.count || 0;
    }

    // Get today's pending orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const [[todayPendingResult]] = await db.query(
      `SELECT COUNT(*) as count FROM pooja_orders 
       WHERE status = 'pending' AND order_date >= ? AND order_date <= ?`,
      [today, todayEnd],
    );

    const [[todayProcessingResult]] = await db.query(
      `SELECT COUNT(*) as count FROM pooja_orders 
       WHERE status = 'processing' AND order_date >= ? AND order_date <= ?`,
      [today, todayEnd],
    );

    res.json({
      success: true,
      workflow: workflow.map((step) => ({
        ...step,
        count: statusCounts[step.status] || 0,
      })),
      stats: {
        pendingOrders: statusCounts.pending || 0,
        processingOrders: statusCounts.processing || 0,
        todayPending: todayPendingResult.count || 0,
        todayProcessing: todayProcessingResult.count || 0,
      },
    });
  } catch (error) {
    console.error("Get Workflow Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching workflow",
    });
  }
};

// 📌 Move Order to Next Status
export const moveToNextStatus = async (req, res) => {
  const { id } = req.params;

  try {
    await db.query("START TRANSACTION");

    // Get current order
    const [[order]] = await db.query(
      `SELECT o.*, u.fullname AS customer_name 
       FROM pooja_orders o 
       JOIN users_register u ON o.user_id = u.id 
       WHERE o.id = ?`,
      [id],
    );

    if (!order) {
      await db.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    // Determine next status
    const nextStatusMap = {
      pending: "confirmed",
      confirmed: "processing",
      processing: "ready_to_ship",
      ready_to_ship: "shipped",
      shipped: "out_for_delivery",
      out_for_delivery: "delivered",
      delivered: null,
      cancelled: null,
      returned: null,
    };

    const nextStatus = nextStatusMap[order.status];

    if (!nextStatus) {
      await db.query("ROLLBACK");
      return res.status(400).json({
        success: false,
        error: "Order is already at final status",
      });
    }

    const oldStatus = order.status;

    // Update order status
    let updateQuery = "UPDATE pooja_orders SET status = ?, updated_at = NOW()";
    const updateParams = [nextStatus];

    // Set status-specific timestamps
    switch (nextStatus) {
      case "confirmed":
        updateQuery += ", confirmed_at = NOW()";
        break;
      case "processing":
        updateQuery += ", processing_at = NOW()";
        break;
      case "ready_to_ship":
        updateQuery += ", ready_to_ship_at = NOW()";
        break;
      case "shipped":
        updateQuery += ", shipped_at = NOW()";
        // Generate tracking info
        const trackingNumber = `TRK${Date.now()}${id}`;
        const carriers = [
          "Delhivery",
          "BlueDart",
          "DTDC",
          "Ecom Express",
          "XpressBees",
        ];
        const carrier = carriers[Math.floor(Math.random() * carriers.length)];

        // Add shipping info
        const [[existingShipping]] = await db.query(
          "SELECT id FROM pooja_order_shipping WHERE order_id = ?",
          [id],
        );

        if (existingShipping) {
          await db.query(
            `UPDATE pooja_order_shipping 
             SET tracking_number = ?, carrier = ?, estimated_delivery = DATE_ADD(NOW(), INTERVAL 3 DAY), updated_at = NOW()
             WHERE order_id = ?`,
            [trackingNumber, carrier, id],
          );
        } else {
          await db.query(
            `INSERT INTO pooja_order_shipping 
             (order_id, tracking_number, carrier, estimated_delivery) 
             VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 3 DAY))`,
            [id, trackingNumber, carrier],
          );
        }
        break;
      case "out_for_delivery":
        updateQuery += ", out_for_delivery_at = NOW()";
        break;
      case "delivered":
        updateQuery += ", delivered_at = NOW()";
        break;
    }

    updateQuery += " WHERE id = ?";
    updateParams.push(id);

    const [result] = await db.query(updateQuery, updateParams);

    if (result.affectedRows === 0) {
      await db.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    // Add to status history
    await db.query(
      `INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) 
       VALUES (?, ?, ?, ?)`,
      [
        id,
        nextStatus,
        `Manually moved from ${oldStatus} to ${nextStatus}`,
        req.user?.id || 1,
      ],
    );

    await db.query("COMMIT");

    res.json({
      success: true,
      message: `Order moved from ${oldStatus} to ${nextStatus}`,
      newStatus: nextStatus,
      oldStatus: oldStatus,
    });
  } catch (err) {
    await db.query("ROLLBACK");
    console.error("Move to Next Status Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update order status",
    });
  }
};

// 📌 Bulk Move to Next Status
export const bulkMoveToNextStatus = async (req, res) => {
  const { orderIds } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    return res.status(400).json({
      success: false,
      error: "No order IDs provided",
    });
  }

  try {
    await db.query("START TRANSACTION");

    const results = [];

    for (const orderId of orderIds) {
      try {
        // Get current order
        const [[order]] = await db.query(
          `SELECT status FROM pooja_orders WHERE id = ?`,
          [orderId],
        );

        if (!order) {
          results.push({ orderId, success: false, error: "Order not found" });
          continue;
        }

        // Determine next status
        const nextStatusMap = {
          pending: "confirmed",
          confirmed: "processing",
          processing: "ready_to_ship",
          ready_to_ship: "shipped",
          shipped: "out_for_delivery",
          out_for_delivery: "delivered",
          delivered: null,
          cancelled: null,
          returned: null,
        };

        const nextStatus = nextStatusMap[order.status];

        if (!nextStatus) {
          results.push({
            orderId,
            success: false,
            error: "Order is at final status",
          });
          continue;
        }

        const oldStatus = order.status;

        // Update order status
        let updateQuery =
          "UPDATE pooja_orders SET status = ?, updated_at = NOW()";
        const updateParams = [nextStatus];

        // Set status-specific timestamps
        switch (nextStatus) {
          case "confirmed":
            updateQuery += ", confirmed_at = NOW()";
            break;
          case "processing":
            updateQuery += ", processing_at = NOW()";
            break;
          case "ready_to_ship":
            updateQuery += ", ready_to_ship_at = NOW()";
            break;
          case "shipped":
            updateQuery += ", shipped_at = NOW()";
            // Generate tracking info
            const trackingNumber = `TRK${Date.now()}${orderId}`;
            const carriers = [
              "Delhivery",
              "BlueDart",
              "DTDC",
              "Ecom Express",
              "XpressBees",
            ];
            const carrier =
              carriers[Math.floor(Math.random() * carriers.length)];

            // Add shipping info
            const [[existingShipping]] = await db.query(
              "SELECT id FROM pooja_order_shipping WHERE order_id = ?",
              [orderId],
            );

            if (existingShipping) {
              await db.query(
                `UPDATE pooja_order_shipping 
                 SET tracking_number = ?, carrier = ?, estimated_delivery = DATE_ADD(NOW(), INTERVAL 3 DAY), updated_at = NOW()
                 WHERE order_id = ?`,
                [trackingNumber, carrier, orderId],
              );
            } else {
              await db.query(
                `INSERT INTO pooja_order_shipping 
                 (order_id, tracking_number, carrier, estimated_delivery) 
                 VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 3 DAY))`,
                [orderId, trackingNumber, carrier],
              );
            }
            break;
          case "out_for_delivery":
            updateQuery += ", out_for_delivery_at = NOW()";
            break;
          case "delivered":
            updateQuery += ", delivered_at = NOW()";
            break;
        }

        updateQuery += " WHERE id = ?";
        updateParams.push(orderId);

        await db.query(updateQuery, updateParams);

        // Add to status history
        await db.query(
          `INSERT INTO pooja_order_status_history (order_id, status, notes, created_by) 
           VALUES (?, ?, ?, ?)`,
          [
            orderId,
            nextStatus,
            `Bulk moved from ${oldStatus} to ${nextStatus}`,
            req.user?.id || 1,
          ],
        );

        results.push({
          orderId,
          success: true,
          message: `Moved from ${oldStatus} to ${nextStatus}`,
          newStatus: nextStatus,
        });
      } catch (err) {
        results.push({ orderId, success: false, error: err.message });
      }
    }

    await db.query("COMMIT");

    const successful = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    res.json({
      success: true,
      message: `Moved ${successful} orders to next status, ${failed} failed`,
      results: results,
    });
  } catch (err) {
    await db.query("ROLLBACK");
    console.error("Bulk Move Error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update orders",
    });
  }
};
