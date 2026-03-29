import db from '../config/db.js';

export const getAllTaxes = async (req, res) => {
  try {
    const [taxes] = await db.query('SELECT * FROM taxes');
    res.json(taxes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch taxes' });
  }
};

export const getTaxById = async (req, res) => {
  try {
    const [tax] = await db.query('SELECT * FROM taxes WHERE id = ?', [req.params.id]);
    res.json(tax[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tax record' });
  }
};

export const createTax = async (req, res) => {
  const { country, rate } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO taxes (country, rate) VALUES (?, ?)',
      [country, rate]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tax record' });
  }
};

export const updateTax = async (req, res) => {
  const { country, rate } = req.body;
  try {
    await db.query(
      'UPDATE taxes SET country=?, rate=? WHERE id=?',
      [country, rate, req.params.id]
    );
    res.json({ message: 'Tax record updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tax record' });
  }
};

export const deleteTax = async (req, res) => {
  try {
    await db.query('DELETE FROM taxes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Tax record deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tax record' });
  }
};