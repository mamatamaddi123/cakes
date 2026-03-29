// controller/adminPanal/dealsController.js
import db from '../../db/config.js';
import fs from 'fs';
import path from 'path';

// Get all deals products
export const getDeals = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM deal_products ORDER BY id DESC");
    
    // Parse images if they are stored as JSON string
    const deals = rows.map(deal => {
      const images = typeof deal.product_images === 'string' ? JSON.parse(deal.product_images) : deal.product_images;
      return {
        ...deal,
        product_images: images,
        image: images && images.length > 0 ? images[0] : "",
        src: images && images.length > 0 ? images[0] : "",
        isFeatured: deal.is_featured === 1
      };
    });
    
    res.json({ success: true, deals });
  } catch (error) {
    console.error("getDeals error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create a new deal product
export const createDeal = async (req, res) => {
  try {
    const { name, price, category, description, is_featured, discount } = req.body;
    
    // Handle images
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => file.filename);
    }
    
    const [result] = await db.query(
      "INSERT INTO deal_products (name, price, category, description, is_featured, discount, product_images) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name, price, category, description, is_featured || 0, discount || 0, JSON.stringify(images)]
    );
    
    res.json({ success: true, message: "Deal product created successfully", id: result.insertId });
  } catch (error) {
    console.error("createDeal error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update a deal product
export const updateDeal = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, description, is_featured, discount, existingImages } = req.body;
    
    // Parse existing images
    let images = [];
    if (existingImages) {
      try {
        images = JSON.parse(existingImages);
      } catch (e) {
        images = existingImages;
      }
    }
    
    // Add new images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.filename);
      images = [...images, ...newImages];
    }
    
    await db.query(
      "UPDATE deal_products SET name = ?, price = ?, category = ?, description = ?, is_featured = ?, discount = ?, product_images = ? WHERE id = ?",
      [name, price, category, description, is_featured || 0, discount || 0, JSON.stringify(images), id]
    );
    
    res.json({ success: true, message: "Deal product updated successfully" });
  } catch (error) {
    console.error("updateDeal error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete a deal product
export const deleteDeal = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Optional: Delete images from filesystem
    const [rows] = await db.query("SELECT product_images FROM deal_products WHERE id = ?", [id]);
    if (rows.length > 0) {
      const images = typeof rows[0].product_images === 'string' ? JSON.parse(rows[0].product_images) : rows[0].product_images;
      if (images && Array.isArray(images)) {
        images.forEach(img => {
          const imgPath = path.join(process.cwd(), 'uploads', 'deals', img);
          if (fs.existsSync(imgPath)) {
            fs.unlinkSync(imgPath);
          }
        });
      }
    }
    
    await db.query("DELETE FROM deal_products WHERE id = ?", [id]);
    res.json({ success: true, message: "Deal product deleted successfully" });
  } catch (error) {
    console.error("deleteDeal error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};
