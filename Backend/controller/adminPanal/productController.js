import db from "../../db/config.js";
import path from "path";
import fs from "fs";
import { API_BASE_URL } from "../../config.js";

// ✅ Helpers
const getImagePaths = (files) => files.map((f) => f.filename);

const getUploadsDir = () => {
  return path.join(process.cwd(), "uploads", "products");
};

const getImageUrls = (imageArray) => {
  if (!imageArray || !Array.isArray(imageArray) || imageArray.length === 0) {
    return [`${API_BASE_URL}/images/placeholder.png`];
  }
  return imageArray.map((filename) => {
    if (filename.includes("http")) return filename;
    return `${API_BASE_URL}/uploads/products/${filename}`;
  });
};

const parseProductImages = (productImages) => {
  try {
    if (typeof productImages === "string") return JSON.parse(productImages);
    if (Array.isArray(productImages)) return productImages;
    return [];
  } catch (error) {
    console.error("Error parsing product images:", error);
    return [];
  }
};

//
// ✅ Create Product
//
export const createProduct = async (req, res) => {
  console.log("🟢 Create product started");

  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "At least one image is required" });
    }

    const {
      product_name,
      slug,
      price,
      discount = "0",
      description = "",
      category_id,
      brand_id,
      sku = "",
      size = "",
      color = "",
      weight = "0",
      meta_tags = "",
      product_status = "active",
      availability = "available", // ADD THIS
      meta_title = "",
      meta_description = "",
      is_featured = "0",
      is_deal = "0", // ADD THIS
      tax_id = null,
    } = req.body;

    if (!product_name || !slug || !price || !category_id || !brand_id) {
      req.files.forEach((file) => {
        const filePath = path.join(getUploadsDir(), file.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
      return res.status(400).json({ error: "Missing required fields" });
    }

    const normalizeValue = (v) =>
      typeof v === "string" ? v.trim().toLowerCase() : v;
    const featuredFlag = ["1", "true", "yes", 1, true].includes(
      normalizeValue(is_featured),
    )
      ? 1
      : 0;

    const dealFlag = ["1", "true", "yes", 1, true].includes(
      normalizeValue(is_deal),
    )
      ? 1
      : 0;

    const product_images = req.files.map((file) => file.filename);

    const [result] = await db.execute(
      `INSERT INTO pooja_products
       (product_name, slug, price, discount, description, product_images, category_id, brand_id,
        sku, size, color, weight, meta_tags, product_status, availability, meta_title, meta_description, is_featured, is_deal, tax_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, // UPDATED
      [
        product_name,
        slug,
        parseFloat(price),
        parseFloat(discount),
        description,
        JSON.stringify(product_images),
        parseInt(category_id),
        parseInt(brand_id),
        sku,
        size,
        color,
        parseFloat(weight),
        meta_tags,
        product_status,
        availability, // ADD THIS
        meta_title,
        meta_description,
        featuredFlag,
        dealFlag,
        tax_id ? parseInt(tax_id) : null,
      ],
    );

    console.log("✅ Product created with ID:", result.insertId);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product_id: result.insertId,
      images: getImageUrls(product_images),
      is_featured: featuredFlag,
      availability: availability, // ADD THIS
    });
  } catch (err) {
    console.error("❌ Create product error:", err);
    if (req.files) {
      req.files.forEach((file) => {
        const filePath = path.join(getUploadsDir(), file.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }
    res.status(500).json({
      success: false,
      error: "Failed to create product",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

//
// ✅ Get Products (with tax info + pagination)
//
export const getProducts = async (req, res) => {
  try {
    const { is_featured, is_deal, category_id, page = 1, limit = 10 } = req.query;

    let sql = `
      SELECT p.*, c.category_name, b.brand_name, t.tax_name, t.rate AS tax_rate
      FROM pooja_products p
      JOIN pooja_categories c ON p.category_id = c.category_id
      JOIN pooja_brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE 1=1
    `;

    const params = [];

    if (typeof is_featured !== "undefined") {
      const featuredFlag = ["1", "true", "yes", 1, true].includes(
        typeof is_featured === "string"
          ? is_featured.trim().toLowerCase()
          : is_featured,
      )
        ? 1
        : 0;
      sql += " AND p.is_featured = ?";
      params.push(featuredFlag);
    }

    if (typeof is_deal !== "undefined") {
      const dealFlag = ["1", "true", "yes", 1, true].includes(
        typeof is_deal === "string" ? is_deal.trim().toLowerCase() : is_deal,
      )
        ? 1
        : 0;
      sql += " AND p.is_deal = ?";
      params.push(dealFlag);
    }

    if (category_id && !isNaN(category_id)) {
      sql += " AND p.category_id = ?";
      params.push(parseInt(category_id));
    }

    const offset = (page - 1) * limit;
    sql += " ORDER BY p.created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), offset);

    const [rows] = await db.execute(sql, params);

    const products = rows.map((product) => ({
      ...product,
      product_images: getImageUrls(parseProductImages(product.product_images)),
    }));

    let countSql = "SELECT COUNT(*) as total FROM pooja_products WHERE 1=1";
    const countParams = [];

    if (typeof is_featured !== "undefined") {
      const featuredFlag = ["1", "true", "yes", 1, true].includes(
        typeof is_featured === "string"
          ? is_featured.trim().toLowerCase()
          : is_featured,
      )
        ? 1
        : 0;
      countSql += " AND is_featured = ?";
      countParams.push(featuredFlag);
    }

    if (typeof is_deal !== "undefined") {
      const dealFlag = ["1", "true", "yes", 1, true].includes(
        typeof is_deal === "string" ? is_deal.trim().toLowerCase() : is_deal,
      )
        ? 1
        : 0;
      countSql += " AND is_deal = ?";
      countParams.push(dealFlag);
    }

    if (category_id && !isNaN(category_id)) {
      countSql += " AND category_id = ?";
      countParams.push(parseInt(category_id));
    }

    const [countRows] = await db.execute(countSql, countParams);
    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProducts: total,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (err) {
    console.error("Get products error:", err);
    res
      .status(500)
      .json({ error: "Failed to fetch products", details: err.message });
  }
};

//
// ✅ Get Product by ID (with tax info)
//
export const getProductById = async (req, res) => {
  try {
    const [products] = await db.execute(
      `
      SELECT p.*, c.category_name, b.brand_name, t.tax_name, t.rate AS tax_rate
      FROM pooja_products p
      JOIN pooja_categories c ON p.category_id = c.category_id
      JOIN pooja_brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE p.product_id = ?`,
      [req.params.id],
    );

    if (products.length === 0)
      return res.status(404).json({ error: "Product not found" });

    const product = products[0];

    res.json({
      ...product,
      product_images: getImageUrls(parseProductImages(product.product_images)),
    });
  } catch (err) {
    console.error("Get product by ID error:", err);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

//
// ✅ Update Product
//
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      product_name,
      slug,
      price,
      discount = "0",
      description = "",
      category_id,
      brand_id,
      sku = "",
      size = "",
      color = "",
      weight = "0",
      meta_tags = "",
      product_status = "active",
      availability = "available", // ADD THIS
      meta_title = "",
      meta_description = "",
      existing_images = [],
      is_featured = "0",
      is_deal = "0", // ADD THIS
      tax_id = null,
    } = req.body;

    if (!product_name || !slug || !price || !category_id || !brand_id) {
      return res.status(400).json({ error: "Missing required fields." });
    }

    const newImages = req.files?.length ? getImagePaths(req.files) : [];
    const finalImages = [...existing_images, ...newImages];

    const normalizeValue = (v) =>
      typeof v === "string" ? v.trim().toLowerCase() : v;
    const featuredFlag = ["1", "true", "yes", 1, true].includes(
      normalizeValue(is_featured),
    )
      ? 1
      : 0;

    const dealFlag = ["1", "true", "yes", 1, true].includes(
      normalizeValue(is_deal),
    )
      ? 1
      : 0;

    const fields = [
      "product_name",
      "slug",
      "price",
      "discount",
      "description",
      "category_id",
      "brand_id",
      "sku",
      "size",
      "color",
      "weight",
      "meta_tags",
      "product_status",
      "availability",
      "meta_title",
      "meta_description", // UPDATED
      "product_images",
      "is_featured",
      "is_deal", // ADD THIS
      "tax_id",
    ];

    const values = [
      product_name,
      slug,
      parseFloat(price),
      parseFloat(discount),
      description,
      parseInt(category_id),
      parseInt(brand_id),
      sku,
      size,
      color,
      parseFloat(weight),
      meta_tags,
      product_status,
      availability, // ADD THIS
      meta_title,
      meta_description,
      JSON.stringify(finalImages),
      featuredFlag,
      dealFlag,
      tax_id ? parseInt(tax_id) : null,
    ];

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    await db.execute(
      `UPDATE pooja_products SET ${setClause} WHERE product_id = ?`,
      [...values, id],
    );

    res.json({
      message: "Product updated successfully",
      images: getImageUrls(finalImages),
      is_featured: featuredFlag,
      availability: availability, // ADD THIS
    });
  } catch (err) {
    console.error("Update product error:", err);
    res
      .status(500)
      .json({ error: "Failed to update product", details: err.message });
  }
};

//
// ✅ Delete Product
//
export const deleteProduct = async (req, res) => {
  try {
    const [products] = await db.execute(
      "SELECT product_images FROM pooja_products WHERE product_id = ?",
      [req.params.id],
    );

    if (products.length > 0) {
      const product = products[0];
      const images = parseProductImages(product.product_images);

      images.forEach((filename) => {
        const filePath = path.join(getUploadsDir(), filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }

    await db.execute("DELETE FROM pooja_products WHERE product_id = ?", [
      req.params.id,
    ]);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
};

//
// ✅ Brands & Categories
//
export const getAllBrands = async (req, res) => {
  try {
    const [brands] = await db.query(
      "SELECT brand_id, brand_name FROM pooja_brands ORDER BY brand_name ASC",
    );
    res.json(brands);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch brands" });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query(
      "SELECT category_id, category_name FROM pooja_categories ORDER BY category_name ASC",
    );
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch categories" });
  }
};

//
// ✅ Remove Selected Images
//
export const removeProductImages = async (req, res) => {
  try {
    const { productId } = req.params;
    const { imagesToDelete } = req.body;

    if (
      !productId ||
      !imagesToDelete ||
      !Array.isArray(imagesToDelete) ||
      imagesToDelete.length === 0
    ) {
      return res.status(400).json({
        error:
          "Product ID and array of image filenames to delete are required.",
      });
    }

    const [products] = await db.execute(
      "SELECT * FROM pooja_products WHERE product_id = ?",
      [productId],
    );
    if (products.length === 0)
      return res.status(404).json({ error: "Product not found." });

    const product = products[0];
    const currentImages = parseProductImages(product.product_images);
    const updatedImages = currentImages.filter(
      (filename) => !imagesToDelete.includes(filename),
    );

    const uploadsDir = getUploadsDir();
    imagesToDelete.forEach((filename) => {
      const filePath = path.join(uploadsDir, filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    await db.execute(
      "UPDATE pooja_products SET product_images = ? WHERE product_id = ?",
      [JSON.stringify(updatedImages), productId],
    );

    const [updatedProducts] = await db.execute(
      `
      SELECT p.*, c.category_name, b.brand_name, t.tax_name, t.rate AS tax_rate
      FROM pooja_products p
      JOIN pooja_categories c ON p.category_id = c.category_id
      JOIN pooja_brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE p.product_id = ?`,
      [productId],
    );

    const updatedProduct = updatedProducts[0];

    res.json({
      message: "Images deleted successfully",
      product: {
        ...updatedProduct,
        product_images: getImageUrls(
          parseProductImages(updatedProduct.product_images),
        ),
      },
    });
  } catch (err) {
    console.error("Remove product images error:", err);
    res.status(500).json({ error: "Failed to delete product images" });
  }
};

//
// ✅ Get Products by Category (with tax info)
//
export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Check if categoryId is a number or a slug
    const isNumber = !isNaN(categoryId);
    const queryField = isNumber ? "category_id" : "slug";

    const [categoryRows] = await db.execute(
      `SELECT * FROM pooja_categories WHERE ${queryField} = ?`,
      [categoryId],
    );

    if (categoryRows.length === 0)
      return res.status(404).json({ message: "Category not found" });

    const category = categoryRows[0];
    const actualCategoryId = category.category_id;

    const [products] = await db.execute(
      `
      SELECT p.*, c.category_name, b.brand_name, t.tax_name, t.rate AS tax_rate
      FROM pooja_products p
      JOIN pooja_categories c ON p.category_id = c.category_id
      JOIN pooja_brands b ON p.brand_id = b.brand_id
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE p.category_id = ?
      ORDER BY p.created_at DESC`,
      [actualCategoryId],
    );

    const parsedProducts = products.map((product) => ({
      ...product,
      product_images: getImageUrls(parseProductImages(product.product_images)),
    }));

    return res.json({ category, products: parsedProducts });
  } catch (err) {
    console.error("Error fetching products by category:", err);
    if (!res.headersSent) {
      return res.status(500).json({ message: "Failed to fetch products" });
    }
  }
};

//
// ✅ Related Products (with tax info)
//
export const getRelatedProducts = async (req, res) => {
  try {
    const [products] = await db.execute(
      `
      SELECT p.*, t.tax_name, t.rate AS tax_rate
      FROM pooja_products p
      LEFT JOIN taxes t ON p.tax_id = t.id
      WHERE category_id = (SELECT category_id FROM pooja_products WHERE product_id = ?)
      AND product_id != ?
      LIMIT 10`,
      [req.params.id, req.params.id],
    );

    const productsWithUrls = products.map((p) => ({
      ...p,
      product_images: getImageUrls(parseProductImages(p.product_images)),
    }));

    res.json({ success: true, products: productsWithUrls });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch related products" });
  }
};

//
// ✅ Activate Product (Simple status update)
//
export const activateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const [products] = await db.execute(
      "SELECT product_id FROM pooja_products WHERE product_id = ?",
      [id],
    );

    if (products.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Update only the status
    await db.execute(
      "UPDATE pooja_products SET product_status = ? WHERE product_id = ?",
      ["active", id],
    );

    res.json({
      success: true,
      message: "Product activated successfully",
      product_id: parseInt(id),
      product_status: "active",
    });
  } catch (err) {
    console.error("Activate product error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to activate product",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

//
// ✅ Deactivate Product (Simple status update)
//
export const deactivateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const [products] = await db.execute(
      "SELECT product_id FROM pooja_products WHERE product_id = ?",
      [id],
    );

    if (products.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Update only the status
    await db.execute(
      "UPDATE pooja_products SET product_status = ? WHERE product_id = ?",
      ["inactive", id],
    );

    res.json({
      success: true,
      message: "Product deactivated successfully",
      product_id: parseInt(id),
      product_status: "inactive",
    });
  } catch (err) {
    console.error("Deactivate product error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to deactivate product",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};

//
// ✅ Toggle Product Status (Single endpoint for both)
//
export const toggleProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        error: 'Status is required and must be either "active" or "inactive"',
      });
    }

    // Check if product exists
    const [products] = await db.execute(
      "SELECT product_id, product_status, availability FROM pooja_products WHERE product_id = ?",
      [id],
    );

    if (products.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const currentProduct = products[0];

    // Update the status
    await db.execute(
      "UPDATE pooja_products SET product_status = ? WHERE product_id = ?",
      [status, id],
    );

    res.json({
      success: true,
      message: `Product ${status === "active" ? "activated" : "deactivated"} successfully`,
      product_id: parseInt(id),
      previous_status: currentProduct.product_status,
      current_status: status,
      availability: currentProduct.availability, // Include availability in response
    });
  } catch (err) {
    console.error("Toggle product status error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to update product status",
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
};
