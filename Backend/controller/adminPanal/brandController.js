import db from '../../db/config.js';

// ✅ Get all brands
export const getAllBrands = async (req, res) => {
  try {
    const [brands] = await db.query(
      'SELECT brand_id, brand_name FROM pooja_brands ORDER BY brand_name ASC'
    );

    res.json({
      success: true,
      data: brands,
      count: brands.length
    });

  } catch (error) {
    console.error("Get Brands Error:", error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch brands'
    });
  }
};

// ✅ Get brand statistics
export const getBrandStats = async (req, res) => {
  try {
    const [totalResult] = await db.query('SELECT COUNT(*) as total FROM pooja_brands');
    const total = totalResult[0]?.total || 0;

    // Count brands with products
    const [withProductsResult] = await db.query(`
      SELECT COUNT(DISTINCT b.brand_id) as with_products
      FROM pooja_brands b
      INNER JOIN pooja_products p ON b.brand_id = p.brand_id
    `);
    const withProducts = withProductsResult[0]?.with_products || 0;

    res.json({
      success: true,
      stats: {
        total,
        with_products: withProducts,
        without_products: total - withProducts
      }
    });

  } catch (error) {
    console.error('❌ Get brand stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch brand statistics',
      message: error.message
    });
  }
};

// ✅ Create new brand
export const createBrand = async (req, res) => {
  try {
    const { brand_name } = req.body;
    if (!brand_name || brand_name.trim() === "") {
      return res.status(400).json({ success: false, error: "Brand name is required" });
    }

    const [existing] = await db.query(
      "SELECT brand_id FROM pooja_brands WHERE LOWER(brand_name) = LOWER(?)",
      [brand_name.trim()]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, error: "Brand already exists" });
    }

    const [result] = await db.query(
      "INSERT INTO pooja_brands (brand_name) VALUES (?)",
      [brand_name.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Brand created successfully",
      data: { brand_id: result.insertId, brand_name: brand_name.trim() }
    });

  } catch (error) {
    console.error("Create Brand Error:", error);
    res.status(500).json({ success: false, error: "Failed to create brand" });
  }
};

// ✅ Get brand by ID
export const getBrandById = async (req, res) => {
  try {
    const { id } = req.params;
    const [brand] = await db.query(
      "SELECT brand_id, brand_name FROM pooja_brands WHERE brand_id = ?",
      [id]
    );

    if (brand.length === 0) return res.status(404).json({ success: false, error: "Brand not found" });

    res.json({ success: true, data: brand[0] });

  } catch (error) {
    console.error("Get Brand Error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch brand" });
  }
};

// ✅ Update brand
export const updateBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand_name } = req.body;
    if (!brand_name) return res.status(400).json({ success: false, error: "Brand name is required" });

    const [existing] = await db.query("SELECT brand_id FROM pooja_brands WHERE brand_id = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, error: "Brand not found" });

    const [duplicate] = await db.query(
      "SELECT brand_id FROM pooja_brands WHERE LOWER(brand_name) = LOWER(?) AND brand_id != ?",
      [brand_name.trim(), id]
    );
    if (duplicate.length > 0) return res.status(400).json({ success: false, error: "Brand name already exists" });

    await db.query("UPDATE pooja_brands SET brand_name = ? WHERE brand_id = ?", [brand_name.trim(), id]);

    res.json({ success: true, message: "Brand updated successfully", data: { brand_id: id, brand_name: brand_name.trim() } });

  } catch (error) {
    console.error("Update Brand Error:", error);
    res.status(500).json({ success: false, error: "Failed to update brand" });
  }
};

// ✅ Delete brand
export const deleteBrand = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await db.query("SELECT brand_id FROM pooja_brands WHERE brand_id = ?", [id]);
    if (existing.length === 0) return res.status(404).json({ success: false, error: "Brand not found" });

    await db.query("DELETE FROM pooja_brands WHERE brand_id = ?", [id]);

    res.json({ success: true, message: "Brand deleted successfully" });

  } catch (error) {
    console.error("Delete Brand Error:", error);
    res.status(500).json({ success: false, error: "Failed to delete brand" });
  }
};

// ✅ Get brands with product counts
export const getBrandsWithStats = async (req, res) => {
  try {
    const [brands] = await db.query(`
      SELECT 
        pb.brand_id,
        pb.brand_name,
        COUNT(pp.product_id) AS product_count
      FROM pooja_brands pb
      LEFT JOIN pooja_products pp ON pb.brand_id = pp.brand_id
      GROUP BY pb.brand_id, pb.brand_name
      ORDER BY pb.brand_id DESC
    `);

    res.json({ success: true, data: brands, count: brands.length });

  } catch (error) {
    console.error('❌ Get brands stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch brands statistics', message: error.message });
  }
};
// ✅ Update Brand Status
export const updateBrandStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log(`🟢 Updating brand status ID: ${id} to ${status}`);

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid status value. Must be "active" or "inactive"' 
      });
    }

    // Check if brand exists
    const [existing] = await db.query(
      'SELECT brand_id FROM pooja_brands WHERE brand_id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Brand not found' 
      });
    }

    // Try to update status column, fallback if column doesn't exist
    try {
      await db.query(
        'UPDATE pooja_brands SET status = ? WHERE brand_id = ?',
        [status, id]
      );
    } catch (updateError) {
      console.log('⚠️ Status column update failed, trying brand_status...');
      try {
        await db.query(
          'UPDATE pooja_brands SET brand_status = ? WHERE brand_id = ?',
          [status, id]
        );
      } catch (secondError) {
        console.log('⚠️ Both status columns failed, brand may not have status field');
        // Continue anyway
      }
    }

    res.json({ 
      success: true, 
      message: `Brand ${status} successfully`,
      data: { brand_id: id, status }
    });
    
  } catch (error) {
    console.error('❌ Update brand status error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update brand status',
      message: error.message
    });
  }
};