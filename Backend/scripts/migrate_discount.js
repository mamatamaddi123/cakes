import db from "../db/config.js";

async function migrate() {
  try {
    console.log("🔍 Checking if discount column exists in deal_products...");
    const [columns] = await db.query("SHOW COLUMNS FROM deal_products LIKE 'discount'");
    
    if (columns.length === 0) {
      console.log("🚀 Adding discount column to deal_products...");
      await db.query("ALTER TABLE deal_products ADD COLUMN discount DECIMAL(5,2) DEFAULT 20.00 AFTER price");
      console.log("✅ Column added successfully.");
    } else {
      console.log("ℹ️ Column already exists.");
    }
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  }
}

migrate();
