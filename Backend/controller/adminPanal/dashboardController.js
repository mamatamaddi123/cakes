import db from "../../db/config.js";

export const getDashboardMetrics = async (req, res) => {
  try {
    const [[{ total_sales }]] = await db.query(
      "SELECT SUM(total_amount) AS total_sales FROM pooja_orders",
    );
    const [[{ total_orders }]] = await db.query(
      "SELECT COUNT(*) AS total_orders FROM pooja_orders",
    );
    const [[{ total_customers }]] = await db.query(
      "SELECT COUNT(*) AS total_customers FROM users_register",
    );
    const [[{ total_products }]] = await db.query(
      "SELECT COUNT(*) AS total_products FROM pooja_products",
    );
    res.json({ total_sales, total_orders, total_customers, total_products });
  } catch (error) {
    console.error("Dashboard metrics error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard metrics" });
  }
};

export const getSalesReport = async (req, res) => {
  try {
    const [sales] = await db.query(
      `SELECT DATE(order_date) AS date, SUM(total_amount) AS daily_total
       FROM pooja_orders
       GROUP BY DATE(order_date)
       ORDER BY DATE(order_date) ASC`, // Changed to ASC for graph
    );
    res.json(sales);
  } catch (error) {
    console.error("Sales report error:", error);
    res.status(500).json({ error: "Failed to fetch sales report" });
  }
};

export const getTopProductsReport = async (req, res) => {
  try {
    const [topProducts] = await db.query(
      `SELECT p.product_name as name, SUM(oi.quantity) AS total_sold
       FROM poojaorder_items oi
       JOIN pooja_products p ON oi.product_id = p.product_id
       GROUP BY p.product_name
       ORDER BY total_sold DESC
       LIMIT 5`,
    );
    res.json(topProducts);
  } catch (error) {
    console.error("Top products error:", error);
    res.status(500).json({ error: "Failed to fetch top products report" });
  }
};
