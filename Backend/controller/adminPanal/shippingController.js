// controller/adminPanel/shippingController.js
import db from '../../db/config.js';

// Helper to validate no overlap
const validateNoOverlap = async (min, max, excludeId = null) => {
  try {
    const params = [];
    let query = `
      SELECT id, name, min_order_amount, max_order_amount 
      FROM shipping_methods 
      WHERE is_active = 1 
    `;

    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }

    const [methods] = await db.query(query, params);
    
    for (const method of methods) {
      const methodMin = method.min_order_amount || 0;
      const methodMax = method.max_order_amount === null ? Infinity : method.max_order_amount;
      const newMax = max === null ? Infinity : max;
      
      // Check for overlap
      if (
        (min >= methodMin && min <= methodMax) || // New min falls within existing range
        (newMax >= methodMin && newMax <= methodMax) || // New max falls within existing range
        (methodMin >= min && methodMin <= newMax) || // Existing min falls within new range
        (methodMax >= min && methodMax <= newMax) // Existing max falls within new range
      ) {
        const overlapMsg = method.max_order_amount === null 
          ? `₹${method.min_order_amount}+`
          : `₹${method.min_order_amount} - ₹${method.max_order_amount}`;
        
        return {
          valid: false,
          error: `Range overlaps with "${method.name}" (${overlapMsg})`
        };
      }
    }
    
    return { valid: true };
  } catch (error) {
    console.error('Error checking overlap:', error);
    return { valid: false, error: 'Error checking range overlap' };
  }
};

// Calculate shipping cost
export const calculateShippingCost = async (orderAmount) => {
  try {
    const [methods] = await db.query(`
      SELECT * FROM shipping_methods 
      WHERE is_active = 1
      ORDER BY min_order_amount ASC
    `);
    
    if (methods.length === 0) {
      return { shippingCost: 0, method: null };
    }
    
    // Find appropriate method
    const orderAmountNum = parseFloat(orderAmount);
    let selectedMethod = null;
    
    for (const method of methods) {
      const min = parseFloat(method.min_order_amount) || 0;
      const max = method.max_order_amount === null ? Infinity : parseFloat(method.max_order_amount);
      
      if (orderAmountNum >= min && orderAmountNum <= max) {
        selectedMethod = method;
        break;
      }
    }
    
    return {
      shippingCost: selectedMethod ? parseFloat(selectedMethod.cost) : 0,
      method: selectedMethod
    };
    
  } catch (error) {
    console.error('Error calculating shipping cost:', error);
    return { shippingCost: 0, method: null, error: 'Failed to calculate shipping cost' };
  }
};

// Calculate shipping endpoint
export const calculateShipping = async (req, res) => {
  try {
    const { orderAmount } = req.body;
    
    if (orderAmount === undefined || orderAmount === null) {
      return res.status(400).json({ error: 'Order amount is required' });
    }
    
    const orderAmountNum = parseFloat(orderAmount);
    
    if (isNaN(orderAmountNum) || orderAmountNum < 0) {
      return res.status(400).json({ error: 'Invalid order amount' });
    }
    
    const result = await calculateShippingCost(orderAmountNum);
    
    if (result.error) {
      return res.status(500).json({ error: result.error });
    }
    
    res.json(result);
  } catch (error) {
    console.error('Error calculating shipping:', error);
    res.status(500).json({ error: 'Failed to calculate shipping' });
  }
};

// Get all shipping methods
export const getAllShippingMethods = async (req, res) => {
  try {
    const [methods] = await db.query(`
      SELECT * FROM shipping_methods 
      ORDER BY min_order_amount ASC, is_active DESC
    `);
    
    const formattedMethods = methods.map(method => ({
      ...method,
      cost: parseFloat(method.cost) || 0,
      min_order_amount: parseFloat(method.min_order_amount) || 0,
      max_order_amount: method.max_order_amount ? parseFloat(method.max_order_amount) : null,
      is_active: method.is_active === 1 || method.is_active === true
    }));
    
    res.json(formattedMethods);
  } catch (error) {
    console.error('Error fetching shipping methods:', error);
    res.status(500).json({ error: 'Failed to fetch shipping methods' });
  }
};

// Create shipping method
export const createShippingMethod = async (req, res) => {
  const { 
    name, 
    cost, 
    estimated_time, 
    description, 
    min_order_amount,
    max_order_amount,
    is_active = true
  } = req.body;

  // Validation
  if (!name || cost === undefined || !estimated_time || min_order_amount === undefined) {
    return res.status(400).json({ 
      error: 'Missing required fields: name, cost, estimated_time, min_order_amount' 
    });
  }

  // Parse numbers
  const min = parseFloat(min_order_amount) || 0;
  const max = max_order_amount !== null && max_order_amount !== '' ? parseFloat(max_order_amount) : null;
  const shippingCost = parseFloat(cost) || 0;

  // Validate min/max
  if (min < 0) {
    return res.status(400).json({ error: 'Minimum order amount cannot be negative' });
  }

  if (max !== null) {
    if (max <= min) {
      return res.status(400).json({ 
        error: 'Maximum order amount must be greater than minimum' 
      });
    }
  }

  // Check for overlap
  const overlapCheck = await validateNoOverlap(min, max);
  if (!overlapCheck.valid) {
    return res.status(400).json({ error: overlapCheck.error });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO shipping_methods 
      (name, cost, estimated_time, description, min_order_amount, max_order_amount, is_active) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name, 
        shippingCost, 
        estimated_time, 
        description || null, 
        min, 
        max,
        is_active ? 1 : 0
      ]
    );
    
    res.status(201).json({ 
      id: result.insertId,
      message: 'Shipping method created successfully' 
    });
  } catch (error) {
    console.error('Error creating shipping method:', error);
    res.status(500).json({ error: 'Failed to create shipping method' });
  }
};

// Update shipping method
export const updateShippingMethod = async (req, res) => {
  const { id } = req.params;
  const { 
    name, 
    cost, 
    estimated_time, 
    description, 
    min_order_amount,
    max_order_amount,
    is_active = true
  } = req.body;

  try {
    // Check if exists
    const [existing] = await db.query(
      'SELECT * FROM shipping_methods WHERE id = ?',
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Shipping method not found' });
    }

    // Parse numbers
    const min = parseFloat(min_order_amount) || 0;
    const max = max_order_amount !== null && max_order_amount !== '' ? parseFloat(max_order_amount) : null;
    const shippingCost = parseFloat(cost) || 0;

    // Validate
    if (min < 0) {
      return res.status(400).json({ error: 'Minimum order amount cannot be negative' });
    }

    if (max !== null) {
      if (max <= min) {
        return res.status(400).json({ 
          error: 'Maximum order amount must be greater than minimum' 
        });
      }
    }

    // Check for overlap (excluding current method)
    const overlapCheck = await validateNoOverlap(min, max, id);
    if (!overlapCheck.valid) {
      return res.status(400).json({ error: overlapCheck.error });
    }

    const [result] = await db.query(
      `UPDATE shipping_methods 
      SET name=?, cost=?, estimated_time=?, description=?, 
          min_order_amount=?, max_order_amount=?, is_active=?
      WHERE id=?`,
      [
        name, 
        shippingCost, 
        estimated_time, 
        description || null, 
        min, 
        max,
        is_active ? 1 : 0,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Shipping method not found' });
    }

    res.json({ 
      message: 'Shipping method updated successfully',
      updated: result.affectedRows 
    });
  } catch (error) {
    console.error('Error updating shipping method:', error);
    res.status(500).json({ error: 'Failed to update shipping method' });
  }
};

// Delete shipping method
export const deleteShippingMethod = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await db.query(
      'DELETE FROM shipping_methods WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Shipping method not found' });
    }

    res.json({ 
      message: 'Shipping method deleted successfully',
      deleted: result.affectedRows 
    });
  } catch (error) {
    console.error('Error deleting shipping method:', error);
    res.status(500).json({ error: 'Failed to delete shipping method' });
  }
};

// Get shipping method by ID
export const getShippingMethodById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [methods] = await db.query(
      'SELECT * FROM shipping_methods WHERE id = ?',
      [id]
    );

    if (methods.length === 0) {
      return res.status(404).json({ error: 'Shipping method not found' });
    }

    const method = methods[0];
    const formattedMethod = {
      ...method,
      cost: parseFloat(method.cost) || 0,
      min_order_amount: parseFloat(method.min_order_amount) || 0,
      max_order_amount: method.max_order_amount ? parseFloat(method.max_order_amount) : null,
      is_active: method.is_active === 1
    };
    
    res.json(formattedMethod);
  } catch (error) {
    console.error('Error fetching shipping method:', error);
    res.status(500).json({ error: 'Failed to fetch shipping method' });
  }
};