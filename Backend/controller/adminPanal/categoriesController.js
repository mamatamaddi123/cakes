import db from "../../db/config.js";
import { API_BASE_URL } from "../../config.js";

const baseUrl = process.env.BASE_URL || API_BASE_URL;

// Fetch all categories with images

export const getCategories = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM pooja_categories");

    // Add full URL to image paths - FIXED
    const categories = rows.map((category) => ({
      ...category,
      image: category.image
        ? `${baseUrl}/uploads/categories/${category.image}`
        : null,
    }));

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Add new category

export const addCategory = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Uploaded file:", req.file);

    const { category_name, slug } = req.body;
    const image = req.file ? req.file.filename : null; // Just the filename, not the path

    // Validate required fields
    if (!category_name || !slug) {
      return res.status(400).json({
        success: false,
        message: "Category name and slug are required",
      });
    }

    // Check if category already exists
    const [existing] = await db.query(
      "SELECT * FROM pooja_categories WHERE category_name = ? OR slug = ?",
      [category_name, slug],
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Category name or slug already exists",
      });
    }

    // Insert into MySQL database
    const [result] = await db.query(
      "INSERT INTO pooja_categories (category_name, slug, image, status) VALUES (?, ?, ?, ?)",
      [category_name, slug, image, "available"],
    );

    // Get the newly inserted category
    const [newCategory] = await db.query(
      "SELECT * FROM pooja_categories WHERE category_id = ?",
      [result.insertId],
    );

    // Add full URL to image
    const categoryWithImage = {
      ...newCategory[0],
      image: newCategory[0].image
        ? `${baseUrl}/uploads/categories/${newCategory[0].image}`
        : null,
    };

    res.status(201).json({
      success: true,
      message: "Category added successfully",
      category: categoryWithImage,
    });
  } catch (error) {
    console.error("Error in addCategory:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// Get category by ID
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      "SELECT * FROM pooja_categories WHERE category_id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    const category = {
      ...rows[0],
      image: rows[0].image
        ? `${baseUrl}/uploads/categories/${rows[0].image}`
        : null,
    };

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("Error fetching category:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_name, slug, status } = req.body;
    const image = req.file ? req.file.filename : null;

    const [existing] = await db.query(
      "SELECT * FROM pooja_categories WHERE category_id = ?",
      [id],
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    let updateFields = [];
    let values = [];

    if (category_name) {
      updateFields.push("category_name = ?");
      values.push(category_name);
    }
    if (slug) {
      updateFields.push("slug = ?");
      values.push(slug);
    }
    if (image) {
      updateFields.push("image = ?");
      values.push(image);
    }
    if (status) {
      updateFields.push("status = ?");
      values.push(status);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(id);

    await db.query(
      `UPDATE pooja_categories SET ${updateFields.join(", ")} WHERE category_id = ?`,
      values,
    );

    res.status(200).json({ message: "Category updated successfully" });
  } catch (error) {
    console.error("Error updating category:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM pooja_categories WHERE category_id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Fetch only available categories for frontend
export const getAvailableCategories = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM pooja_categories WHERE status = 'available'",
    );

    const categories = rows.map((category) => ({
      ...category,
      image: category.image
        ? `${baseUrl}/uploads/categories/${category.image}`
        : null,
    }));

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Error fetching available categories:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
