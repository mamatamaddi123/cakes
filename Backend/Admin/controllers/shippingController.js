// ... previous code remains unchanged ...

// routes/shipping.routes.js


// controllers/shipping.controller.js
import db from '../config/db.js';

export const getAllShippingMethods = async (req, res) => {
  try {
    const [methods] = await db.query('SELECT * FROM shipping_methods');
    res.json(methods);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shipping methods' });
  }
};

export const getShippingMethodById = async (req, res) => {
  try {
    const [method] = await db.query('SELECT * FROM shipping_methods WHERE id = ?', [req.params.id]);
    res.json(method[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch shipping method' });
  }
};

export const createShippingMethod = async (req, res) => {
  const { name, cost, estimated_time } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO shipping_methods (name, cost, estimated_time) VALUES (?, ?, ?)',
      [name, cost, estimated_time]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create shipping method' });
  }
};

export const updateShippingMethod = async (req, res) => {
  const { name, cost, estimated_time } = req.body;
  try {
    await db.query(
      'UPDATE shipping_methods SET name=?, cost=?, estimated_time=? WHERE id=?',
      [name, cost, estimated_time, req.params.id]
    );
    res.json({ message: 'Shipping method updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update shipping method' });
  }
};

export const deleteShippingMethod = async (req, res) => {
  try {
    await db.query('DELETE FROM shipping_methods WHERE id = ?', [req.params.id]);
    res.json({ message: 'Shipping method deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete shipping method' });
  }
};


