import db from '../config/db.js';


export const getOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, u.name as user_name, a.address_line1, a.city, a.state
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       JOIN user_addresses a ON o.address_id = a.address_id
       ORDER BY o.placed_at DESC`
    );
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    const [[order]] = await db.query(
      `SELECT o.*, u.name as user_name, a.address_line1, a.city, a.state
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       JOIN user_addresses a ON o.address_id = a.address_id
       WHERE o.order_id = ?`,
      [id]
    );

    if (!order) return res.status(404).json({ error: 'Order not found' });

    const [items] = await db.query(
      `SELECT oi.*, p.product_name, p.product_images
       FROM order_items oi
       JOIN products p ON oi.product_id = p.product_id
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({ order, items });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order details' });
  }
};

export const updateOrder = async (req, res) => {
  const { id } = req.params;
  const { order_status } = req.body;

  if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(order_status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  try {
    const [result] = await db.query(
      'UPDATE orders SET order_status = ? WHERE order_id = ?',
      [order_status, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Order not found' });

    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order' });
  }
};


