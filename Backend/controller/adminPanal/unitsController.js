import db from '../../db/config.js';

// ✅ Get all units
export const getAllUnits = async (req, res) => {
  try {
    const [units] = await db.query(
      'SELECT unit_id, unit_name FROM pooja_units ORDER BY unit_name ASC'
    );

    res.json({
      success: true,
      data: units,
      count: units.length
    });

  } catch (error) {
    console.error("Get Units Error:", error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch units'
    });
  }
};

// ✅ Get unit statistics
export const getUnitStats = async (req, res) => {
  try {
    console.log('🟢 Fetching unit stats...');
    
    const [totalResult] = await db.query('SELECT COUNT(*) as total FROM pooja_units');
    const total = totalResult[0]?.total || 0;
    
    let active = 0;
    try {
      const [activeResult] = await db.query(`
        SELECT COUNT(*) as active_count 
        FROM pooja_units 
        WHERE status = 'active'
      `);
      active = activeResult[0]?.active_count || 0;
    } catch {
      active = total;
    }
    
    res.json({
      success: true,
      stats: {
        total,
        active,
        inactive: total - active
      }
    });

  } catch (error) {
    console.error('❌ Get unit stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch unit statistics',
      message: error.message
    });
  }
};

// ✅ Create new unit
export const createUnit = async (req, res) => {
  try {
    const { unit_name } = req.body;

    if (!unit_name || unit_name.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Unit name is required"
      });
    }

    // Check duplicate
    const [existing] = await db.query(
      "SELECT unit_id FROM pooja_units WHERE LOWER(unit_name) = LOWER(?)",
      [unit_name.trim()]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Unit already exists"
      });
    }

    const [result] = await db.query(
      "INSERT INTO pooja_units (unit_name) VALUES (?)",
      [unit_name.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Unit created successfully",
      data: {
        unit_id: result.insertId,
        unit_name: unit_name.trim()
      }
    });

  } catch (error) {
    console.error("Create Unit Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create unit"
    });
  }
};

// ✅ Get unit by ID
export const getUnitById = async (req, res) => {
  try {
    const { id } = req.params;

    const [unit] = await db.query(
      "SELECT unit_id, unit_name FROM pooja_units WHERE unit_id = ?",
      [id]
    );

    if (unit.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Unit not found"
      });
    }

    res.json({
      success: true,
      data: unit[0]
    });

  } catch (error) {
    console.error("Get Unit Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch unit"
    });
  }
};

// ✅ Update unit
export const updateUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const { unit_name } = req.body;

    if (!unit_name) {
      return res.status(400).json({
        success: false,
        error: "Unit name is required"
      });
    }

    const [existing] = await db.query(
      "SELECT unit_id FROM pooja_units WHERE unit_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Unit not found"
      });
    }

    // Check duplicate unit name
    const [duplicate] = await db.query(
      "SELECT unit_id FROM pooja_units WHERE LOWER(unit_name) = LOWER(?) AND unit_id != ?",
      [unit_name.trim(), id]
    );

    if (duplicate.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Unit name already exists"
      });
    }

    await db.query(
      "UPDATE pooja_units SET unit_name = ? WHERE unit_id = ?",
      [unit_name.trim(), id]
    );

    res.json({
      success: true,
      message: "Unit updated successfully",
      data: { unit_id: id, unit_name: unit_name.trim() }
    });

  } catch (error) {
    console.error("Update Unit Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update unit"
    });
  }
};

// ✅ Delete unit
export const deleteUnit = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      "SELECT unit_id FROM pooja_units WHERE unit_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        error: "Unit not found"
      });
    }

    await db.query("DELETE FROM pooja_units WHERE unit_id = ?", [id]);

    res.json({
      success: true,
      message: "Unit deleted successfully"
    });

  } catch (error) {
    console.error("Delete Unit Error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete unit"
    });
  }
};

// ✅ Update unit status
export const updateUnitStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid status value. Must be "active" or "inactive"' 
      });
    }

    const [existing] = await db.query(
      'SELECT unit_id FROM pooja_units WHERE unit_id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Unit not found' 
      });
    }

    await db.query('UPDATE pooja_units SET status = ? WHERE unit_id = ?', [status, id]);

    res.json({ 
      success: true, 
      message: `Unit ${status} successfully`,
      data: { unit_id: id, status }
    });

  } catch (error) {
    console.error('❌ Update unit status error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update unit status',
      message: error.message
    });
  }
};
