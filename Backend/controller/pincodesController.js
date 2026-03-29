import db from '../db/config.js';

// Get all pincodes with filtering and pagination (for admin)
export const getAllPincodes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', state = '', district = '', city = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, pincode, state, district, city, delivery_available, estimated_days, created_at 
      FROM pooja_pincode 
      WHERE 1=1
    `;
    let countQuery = `
      SELECT COUNT(*) as total FROM pooja_pincode 
      WHERE 1=1
    `;
    const queryParams = [];
    const countParams = [];

    // Add search filters
    if (search) {
      query += ` AND (pincode LIKE ? OR state LIKE ? OR district LIKE ? OR city LIKE ?)`;
      countQuery += ` AND (pincode LIKE ? OR state LIKE ? OR district LIKE ? OR city LIKE ?)`;
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (state) {
      query += ` AND state = ?`;
      countQuery += ` AND state = ?`;
      queryParams.push(state);
      countParams.push(state);
    }

    if (district) {
      query += ` AND district = ?`;
      countQuery += ` AND district = ?`;
      queryParams.push(district);
      countParams.push(district);
    }

    if (city) {
      query += ` AND city = ?`;
      countQuery += ` AND city = ?`;
      queryParams.push(city);
      countParams.push(city);
    }

    // Add sorting and pagination
    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), parseInt(offset));

    const [pincodes] = await db.query(query, queryParams);
    const [[countResult]] = await db.query(countQuery, countParams);
    const total = countResult.total;

    // Get unique states, districts, cities for filters
    const [states] = await db.query('SELECT DISTINCT state FROM pooja_pincode ORDER BY state');
    const [districts] = await db.query('SELECT DISTINCT district FROM pooja_pincode ORDER BY district');
    const [cities] = await db.query('SELECT DISTINCT city FROM pooja_pincode ORDER BY city');

    res.json({
      success: true,
      pincodes,
      total,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      filters: {
        states: states.map(s => s.state),
        districts: districts.map(d => d.district),
        cities: cities.map(c => c.city)
      }
    });
  } catch (error) {
    console.error('Error fetching pincodes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pincodes'
    });
  }
};

// Check pincode delivery (for frontend)
export const checkPincodeDelivery = async (req, res) => {
  const { pincode } = req.params;

  try {
    const [results] = await db.query(
      `SELECT pincode, state, district, city, delivery_available, estimated_days 
       FROM pooja_pincode WHERE pincode = ?`,
      [pincode]
    );

    if (results.length === 0) {
      return res.json({
        success: false,
        message: 'Delivery not available for this pincode',
        available: false
      });
    }

    const pincodeData = results[0];
    
    res.json({
      success: true,
      available: pincodeData.delivery_available,
      data: {
        pincode: pincodeData.pincode,
        state: pincodeData.state,
        district: pincodeData.district,
        city: pincodeData.city,
        estimated_days: pincodeData.estimated_days
      },
      message: pincodeData.delivery_available 
        ? `Delivery available to ${pincodeData.city}, ${pincodeData.district}, ${pincodeData.state}. Estimated delivery in ${pincodeData.estimated_days} days.`
        : 'Delivery not available for this pincode'
    });

  } catch (error) {
    console.error('Error checking pincode:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check pincode delivery'
    });
  }
};

// Add new pincode (admin)
export const addPincode = async (req, res) => {
  const {
    pincode,
    state,
    district,
    city,
    delivery_available = true,
    estimated_days = 3
  } = req.body;

  try {
    // Validate required fields
    if (!pincode || !state || !district || !city) {
      return res.status(400).json({
        success: false,
        message: 'Pincode, state, district, and city are required'
      });
    }

    // Check if pincode already exists
    const [existing] = await db.query(
      'SELECT id FROM pooja_pincode WHERE pincode = ?',
      [pincode]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Pincode already exists'
      });
    }

    const [result] = await db.query(
      `INSERT INTO pooja_pincode 
       (pincode, state, district, city, delivery_available, estimated_days) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [pincode, state, district, city, delivery_available, estimated_days]
    );

    res.json({
      success: true,
      message: 'Pincode added successfully',
      id: result.insertId
    });

  } catch (error) {
    console.error('Error adding pincode:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add pincode'
    });
  }
};

// Update pincode (admin)
export const updatePincode = async (req, res) => {
  const { id } = req.params;
  const {
    pincode,
    state,
    district,
    city,
    delivery_available,
    estimated_days
  } = req.body;

  try {
    // Validate required fields
    if (!pincode || !state || !district || !city) {
      return res.status(400).json({
        success: false,
        message: 'Pincode, state, district, and city are required'
      });
    }

    // Check if pincode already exists (excluding current record)
    const [existing] = await db.query(
      'SELECT id FROM pooja_pincode WHERE pincode = ? AND id != ?',
      [pincode, id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Pincode already exists'
      });
    }

    const [result] = await db.query(
      `UPDATE pooja_pincode SET 
       pincode = ?, state = ?, district = ?, city = ?, delivery_available = ?, 
       estimated_days = ?
       WHERE id = ?`,
      [pincode, state, district, city, delivery_available, estimated_days, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pincode not found'
      });
    }

    res.json({
      success: true,
      message: 'Pincode updated successfully'
    });

  } catch (error) {
    console.error('Error updating pincode:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update pincode'
    });
  }
};

// Delete pincode (admin)
export const deletePincode = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM pooja_pincode WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Pincode not found'
      });
    }

    res.json({
      success: true,
      message: 'Pincode deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting pincode:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete pincode'
    });
  }
};

// Bulk upload pincodes (admin)
export const bulkUploadPincodes = async (req, res) => {
  const { pincodes } = req.body;

  if (!Array.isArray(pincodes) || pincodes.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Pincodes array is required'
    });
  }

  try {
    const values = pincodes.map(p => [
      p.pincode, p.state, p.district, p.city,
      p.delivery_available !== undefined ? p.delivery_available : true,
      p.estimated_days || 3
    ]);

    const [result] = await db.query(
      `INSERT INTO pooja_pincode 
       (pincode, state, district, city, delivery_available, estimated_days) 
       VALUES ? 
       ON DUPLICATE KEY UPDATE 
       state = VALUES(state), district = VALUES(district), city = VALUES(city),
       delivery_available = VALUES(delivery_available), estimated_days = VALUES(estimated_days)`,
      [values]
    );

    res.json({
      success: true,
      message: `Pincodes processed successfully. ${result.affectedRows} records affected.`
    });

  } catch (error) {
    console.error('Error in bulk upload:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload pincodes'
    });
  }
};

// Get unique states, districts, cities for filters
export const getPincodeFilters = async (req, res) => {
  try {
    const [states] = await db.query('SELECT DISTINCT state FROM pooja_pincode ORDER BY state');
    const [districts] = await db.query('SELECT DISTINCT district FROM pooja_pincode ORDER BY district');
    const [cities] = await db.query('SELECT DISTINCT city FROM pooja_pincode ORDER BY city');

    res.json({
      success: true,
      filters: {
        states: states.map(s => s.state),
        districts: districts.map(d => d.district),
        cities: cities.map(c => c.city)
      }
    });
  } catch (error) {
    console.error('Error fetching filters:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch filters'
    });
  }
};

// Get districts by state
export const getDistrictsByState = async (req, res) => {
  const { state } = req.params;

  try {
    const [districts] = await db.query(
      'SELECT DISTINCT district FROM pooja_pincode WHERE state = ? ORDER BY district',
      [state]
    );

    res.json({
      success: true,
      districts: districts.map(d => d.district)
    });
  } catch (error) {
    console.error('Error fetching districts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch districts'
    });
  }
};

// Get cities by district
export const getCitiesByDistrict = async (req, res) => {
  const { district } = req.params;

  try {
    const [cities] = await db.query(
      'SELECT DISTINCT city FROM pooja_pincode WHERE district = ? ORDER BY city',
      [district]
    );

    res.json({
      success: true,
      cities: cities.map(c => c.city)
    });
  } catch (error) {
    console.error('Error fetching cities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cities'
    });
  }
};