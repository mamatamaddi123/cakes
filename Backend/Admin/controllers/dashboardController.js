import db from '../config/db.js';

export const getDashboardMetrics = async (req, res) => {
  try {
    const [[{ total_sales }]] = await db.query('SELECT SUM(total_amount) AS total_sales FROM orders');
    const [[{ total_orders }]] = await db.query('SELECT COUNT(*) AS total_orders FROM orders');
    const [[{ total_customers }]] = await db.query('SELECT COUNT(*) AS total_customers FROM customers');
    res.json({ total_sales, total_orders, total_customers });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
};

export const getSalesReport = async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT DATE(created_at) AS date, SUM(total_amount) AS daily_total
       FROM orders
       GROUP BY DATE(created_at)
       ORDER BY DATE(created_at) DESC`
    );
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sales report' });
  }
};

export const getTopProductsReport = async (req, res) => {
  try {
    const [topProducts] = await db.query(
      `SELECT p.name, SUM(oi.quantity) AS total_sold
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       GROUP BY p.name
       ORDER BY total_sold DESC
       LIMIT 10`
    );
    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch top products report' });
  }
};
