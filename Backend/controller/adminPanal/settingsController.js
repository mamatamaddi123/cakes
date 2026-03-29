import db from "../../db/config.js";
import fs from "fs";
import path from "path";

// Get Company Settings
export const getCompanySettings = async (req, res) => {
  try {
    // Check if table exists, if not create it
    await db.query(`
      CREATE TABLE IF NOT EXISTS company_settings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        company_name VARCHAR(255),
        address TEXT,
        gst_no VARCHAR(50),
        email VARCHAR(100),
        phone VARCHAR(20),
        website VARCHAR(255),
        map_url TEXT,
        logo_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Ensure new columns exist (for existing tables)
    try { await db.query("ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS website VARCHAR(255)"); } catch (e) {}
    try { await db.query("ALTER TABLE company_settings ADD COLUMN IF NOT EXISTS map_url TEXT"); } catch (e) {}

    // Check if settings exist
    const [rows] = await db.query("SELECT * FROM company_settings LIMIT 1");

    if (rows.length === 0) {
      // Insert default settings
      const defaultSettings = {
        company_name: "Cakes Time",
        address: "Besides Mi showroom, MIG 14, Last Bus Stop, H B Colony, Visakhapatnam, Andhra Pradesh 530022",
        gst_no: "",
        email: "cake@gmail.com",
        phone: "+91 98765 43210",
        website: "www.caketime.com",
        map_url: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3799.9804926985125!2d83.32164829999999!3d17.7455583!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3943ba9d4f183f%3A0xeba8bfaf1d0d9b3d!2sCakeTime%20vizag!5e0!3m2!1sen!2sin!4v1774627519029!5m2!1sen!2sin",
        logo_url: "",
      };

      const [result] = await db.query(
        "INSERT INTO company_settings (company_name, address, gst_no, email, phone, website, map_url, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          defaultSettings.company_name,
          defaultSettings.address,
          defaultSettings.gst_no,
          defaultSettings.email,
          defaultSettings.phone,
          defaultSettings.website,
          defaultSettings.map_url,
          defaultSettings.logo_url,
        ],
      );

      return res.json({
        success: true,
        settings: { ...defaultSettings, id: result.insertId },
      });
    }

    res.json({ success: true, settings: rows[0] });
  } catch (error) {
    console.error("Error fetching company settings:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch settings" });
  }
};

// Update Company Settings
export const updateCompanySettings = async (req, res) => {
  const { company_name, address, gst_no, email, phone, website, map_url } = req.body;
  let logo_url = req.body.existing_logo;

  if (req.file) {
    // If new logo uploaded, use it
    logo_url = "/" + req.file.path.replace(/\\/g, "/");

    // Optional: Delete old logo if it exists and is different
    // (Skipping for simplicity to avoid accidental deletions of shared images)
  }

  try {
    // Check if record exists
    const [rows] = await db.query("SELECT id FROM company_settings LIMIT 1");

    if (rows.length === 0) {
      // Insert if not exists (though get should have handled it)
      await db.query(
        "INSERT INTO company_settings (company_name, address, gst_no, email, phone, website, map_url, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [company_name, address, gst_no, email, phone, website, map_url, logo_url],
      );
    } else {
      // Update existing
      await db.query(
        "UPDATE company_settings SET company_name = ?, address = ?, gst_no = ?, email = ?, phone = ?, website = ?, map_url = ?, logo_url = ? WHERE id = ?",
        [company_name, address, gst_no, email, phone, website, map_url, logo_url, rows[0].id],
      );
    }

    res.json({
      success: true,
      message: "Settings updated successfully",
      settings: { company_name, address, gst_no, email, phone, website, map_url, logo_url },
    });
  } catch (error) {
    console.error("Error updating company settings:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to update settings" });
  }
};
