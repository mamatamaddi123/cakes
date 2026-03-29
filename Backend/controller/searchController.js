// src/controller/searchController.js
import db from '../db/config.js';

// 🔍 Search products
export const searchProducts = async (req, res) => {
  const { query, category } = req.query;

  try {
    let searchTerm = `%${query?.toLowerCase() || ''}%`;
    let sqlQuery = `
      SELECT * FROM pooja_products 
      WHERE (LOWER(product_name) LIKE ? OR LOWER(description) LIKE ?)
    `;
    let queryParams = [searchTerm, searchTerm];
    
    // Add category filter if specified and not "all"
    if (category && category !== "all") {
      sqlQuery += ' AND category_id = ?';
      queryParams.push(category);
    }

    // Add limit to prevent too many results
    sqlQuery += ' LIMIT 50';

    const [rows] = await db.query(sqlQuery, queryParams);

    if (rows.length === 0) {
      return res.status(200).json({
        message: 'No products found matching your search.',
        products: [],
      });
    }

    res.status(200).json({
      message: 'Products found successfully.',
      products: rows,
    });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({
      message: 'Server error during search',
      error: err.message,
    });
  }
};

// 🔍 Get search suggestions
export const getSearchSuggestions = async (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === "") {
    return res.status(200).json({ suggestions: [] });
  }

  try {
    const searchTerm = `%${query.toLowerCase()}%`;

    // fetch product_id + product_name
    const [rows] = await db.query(
      `SELECT DISTINCT product_id, product_name 
       FROM pooja_products 
       WHERE LOWER(product_name) LIKE ? 
       ORDER BY product_name 
       LIMIT 10`,
      [searchTerm]
    );

    // keep both id + name
    const suggestions = rows.map(row => ({
      id: row.product_id,
      name: row.product_name
    }));

    res.status(200).json({ suggestions });

  } catch (err) {
    console.error("Suggestions error:", err);
    res.status(200).json({
      suggestions: [],
      message: "Error fetching suggestions"
    });
  }
};


// 🗂️ Get category by ID
export const getCategoryById = async (req, res) => {
  const { id } = req.params;
  try {
    // First get category details
    const [categoryRows] = await db.query(
      'SELECT * FROM pooja_categories WHERE category_id = ?',
      [id]
    );

    if (categoryRows.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Then get products in this category
    const [productRows] = await db.query(
      'SELECT * FROM pooja_products WHERE category_id = ? LIMIT 20',
      [id]
    );

    res.status(200).json({
      category: categoryRows[0],
      products: productRows,
    });
  } catch (err) {
    console.error('Category fetch error:', err);
    res.status(500).json({ 
      message: 'Server error during category fetch',
      error: err.message 
    });
  }
};

// 📦 Get product details by ID
export const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM pooja_products WHERE product_id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ message: 'Server error during fetch' });
  }
};