import db from "../../db/config.js";

export const getInventoryLogs = async (req, res) => {
  try {
    const [logs] = await db.query(
      `SELECT il.id, p.product_name AS product_name, il.change, il.reason, il.created_at
       FROM inventory_logs il
       JOIN pooja_products p ON il.product_id = p.product_id
       ORDER BY il.created_at DESC`,
    );
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory logs" });
  }
};

export const updateInventoryStock = async (req, res) => {
  const { product_id, change, reason } = req.body;
  try {
    await db.query(
      "UPDATE pooja_products SET stock = stock + ? WHERE product_id = ?",
      [change, product_id],
    );
    await db.query(
      "INSERT INTO inventory_logs (product_id, change, reason) VALUES (?, ?, ?)",
      [product_id, change, reason],
    );
    res.json({ message: "Inventory updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update inventory" });
  }
};
