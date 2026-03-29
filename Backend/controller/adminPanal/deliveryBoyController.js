import db from "../../db/config.js";
import bcrypt from "bcryptjs";

// List all delivery boys
export const getAllDeliveryBoys = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, role, created_at FROM admins WHERE role = 'delivery_boy'",
    );
    res.json({ success: true, deliveryBoys: rows });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error fetching delivery boys" });
  }
};

// Add a delivery boy
export const addDeliveryBoy = async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO admins (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'delivery_boy')",
      [name, email, phone, hashedPassword],
    );
    res.status(201).json({
      success: true,
      message: "Delivery boy added",
      id: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .json({ success: false, message: "Email already exists" });
    }
    res
      .status(500)
      .json({ success: false, message: "Error adding delivery boy" });
  }
};

// Update delivery boy
export const updateDeliveryBoy = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone } = req.body;
  try {
    await db.query(
      "UPDATE admins SET name = ?, email = ?, phone = ? WHERE id = ? AND role = 'delivery_boy'",
      [name, email, phone, id],
    );
    res.json({ success: true, message: "Delivery boy updated" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Error updating delivery boy" });
  }
};

// Get delivery boy collection report
export const getDeliveryBoyReport = async (req, res) => {
  try {
    const { deliveryBoyId, startDate, endDate } = req.query;

    let query = `
      SELECT 
        a.id, a.name, a.email,
        COUNT(o.id) as total_delivered,
        SUM(o.collected_amount) as total_collected,
        SUM(CASE WHEN o.collection_status = 'pending' AND o.payment_method = 'cod' THEN o.total_amount ELSE 0 END) as pending_cash
      FROM admins a
      LEFT JOIN pooja_orders o ON a.id = o.delivery_boy_id AND o.status = 'delivered'
    `;

    const queryParams = [];

    // Add date filtering to the JOIN condition directly to keep delivery boys in the list even if they have 0 orders in range
    // OR add to WHERE clause if we only want to see active ones.
    // Usually reports show all agents. So let's modify the JOIN condition.

    // However, parameterized queries in ON clause need care.
    // It's easier to append to the query string string based on conditions.

    let dateFilter = "";
    if (startDate && endDate) {
      // Use DATE() to ignore time component
      dateFilter = " AND DATE(o.delivered_at) BETWEEN ? AND ?";
      queryParams.push(startDate, endDate);
    }

    query += dateFilter;

    let whereClause = " WHERE a.role = 'delivery_boy'";

    if (deliveryBoyId) {
      whereClause += " AND a.id = ?";
      queryParams.push(deliveryBoyId);
    }

    query += whereClause + " GROUP BY a.id";

    const [report] = await db.query(query, queryParams);
    res.json({ success: true, report });
  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({ success: false, message: "Error fetching report" });
  }
};
