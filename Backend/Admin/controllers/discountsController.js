import db from '../config/db.js';

export const getAllDiscounts = async (req, res) => {
  try {
    const [discounts] = await db.query('SELECT * FROM discounts');
    res.json(discounts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch discounts' });
  }
};

export const getDiscountById = async (req, res) => {
  try {
    const [discount] = await db.query('SELECT * FROM discounts WHERE id = ?', [req.params.id]);
    res.json(discount[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch discount' });
  }
};

export const createDiscount = async (req, res) => {
  const { code, type, value, min_purchase, expires_at } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO discounts (code, type, value, min_purchase, expires_at) VALUES (?, ?, ?, ?, ?)',
      [code, type, value, min_purchase, expires_at]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create discount' });
  }
};

export const updateDiscount = async (req, res) => {
  const { code, type, value, min_purchase, expires_at } = req.body;
  try {
    await db.query(
      'UPDATE discounts SET code=?, type=?, value=?, min_purchase=?, expires_at=? WHERE id=?',
      [code, type, value, min_purchase, expires_at, req.params.id]
    );
    res.json({ message: 'Discount updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update discount' });
  }
};

export const deleteDiscount = async (req, res) => {
  try {
    await db.query('DELETE FROM discounts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Discount deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete discount' });
  }
};
