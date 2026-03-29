import db from '../config/db.js';
import path from 'path';

// Helper for image paths
const getImagePaths = (files) => {
  return files.map((file) => `/uploads/products/${file.filename}`);
};

// CREATE Product
export const createProduct = async (req, res) => {
  try {
    const {
      product_name, slug, price, discount = '0', description = '',
      category_id, brand_id, tax_id = null, sku = '', size = '', color = '',
      weight = '0', meta_tags = '', product_status = 'active',
      meta_title = '', meta_description = ''
    } = req.body;

    if (!product_name || !slug || !price || !category_id || !brand_id) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const [result] = await db.execute(
      `INSERT INTO products
       (product_name, slug, price, discount, description, product_images, category_id, brand_id,
        tax_id, sku, size, color, weight, meta_tags, product_status, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product_name, slug, parseFloat(price), parseFloat(discount), description,
        JSON.stringify(getImagePaths(req.files || [])), parseInt(category_id),
        parseInt(brand_id), tax_id ? parseInt(tax_id) : null,
        sku, size, color, parseFloat(weight),
        meta_tags, product_status, meta_title, meta_description
      ]
    );

    res.status(201).json({ message: 'Product created', product_id: result.insertId });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// GET All Products
export const getProducts = async (req, res) => {
  try {
    const [products] = await db.execute(`
      SELECT p.*, c.category_name, b.brand_name, t.rate AS tax_rate, t.country AS tax_country
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      JOIN brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      ORDER BY p.created_at DESC
    `);
    res.json(products);
  } catch (err) {
    console.error('Fetch products error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// GET Product by ID
export const getProductById = async (req, res) => {
  try {
    const [product] = await db.execute(`
      SELECT p.*, c.category_name, b.brand_name, t.rate AS tax_rate, t.country AS tax_country
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      JOIN brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE p.product_id = ?`, [req.params.id]);

    if (product.length === 0) return res.status(404).json({ error: 'Product not found' });

    res.json(product[0]);
  } catch (err) {
    console.error('Fetch product error:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// UPDATE Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      product_name, slug, price, discount = '0', description = '',
      category_id, brand_id, tax_id = null, sku = '', size = '', color = '',
      weight = '0', meta_tags = '', product_status = 'active',
      meta_title = '', meta_description = ''
    } = req.body;

    if (!product_name || !slug || !price || !category_id || !brand_id) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }

    const product_images = req.files?.length
      ? JSON.stringify(getImagePaths(req.files))
      : null;

    const fields = [
      'product_name', 'slug', 'price', 'discount', 'description',
      'category_id', 'brand_id', 'tax_id', 'sku', 'size', 'color', 'weight',
      'meta_tags', 'product_status', 'meta_title', 'meta_description'
    ];
    const values = [
      product_name, slug, parseFloat(price), parseFloat(discount), description,
      parseInt(category_id), parseInt(brand_id), tax_id ? parseInt(tax_id) : null,
      sku, size, color, parseFloat(weight),
      meta_tags, product_status, meta_title, meta_description
    ];

    if (product_images) {
      fields.push('product_images');
      values.push(product_images);
    }

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    await db.execute(`UPDATE products SET ${setClause} WHERE product_id = ?`, [...values, id]);

    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// DELETE Product
export const deleteProduct = async (req, res) => {
  try {
    await db.execute('DELETE FROM products WHERE product_id = ?', [req.params.id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// GET Brands
export const getAllBrands = async (req, res) => {
  try {
    const [brands] = await db.query('SELECT brand_id, brand_name FROM brands ORDER BY brand_name ASC');
    res.json(brands);
  } catch (err) {
    console.error('Fetch brands error:', err);
    res.status(500).json({ error: 'Failed to fetch brands' });
  }
};

// GET Categories
export const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT category_id, category_name FROM categories ORDER BY category_name ASC');
    res.json(categories);
  } catch (err) {
    console.error('Fetch categories error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
