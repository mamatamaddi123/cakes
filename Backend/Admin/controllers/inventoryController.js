import db from '../config/db.js';

export const getInventoryLogs = async (req, res) => {
  try {
    const [logs] = await db.query(
      `SELECT il.id, p.name AS product_name, il.change, il.reason, il.created_at
       FROM inventory_logs il
       JOIN products p ON il.product_id = p.id
       ORDER BY il.created_at DESC`
    );
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory logs' });
  }
};

export const updateInventoryStock = async (req, res) => {
  const { product_id, change, reason } = req.body;
  try {
    await db.query('UPDATE products SET stock = stock + ? WHERE id = ?', [change, product_id]);
    await db.query('INSERT INTO inventory_logs (product_id, change, reason) VALUES (?, ?, ?)', [product_id, change, reason]);
    res.json({ message: 'Inventory updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update inventory' });
  }
};
