import db from '../config/db.js';

export const getAllCustomers = async (req, res) => {
  try {
    const [customers] = await db.query('SELECT * FROM customers');
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const [customer] = await db.query('SELECT * FROM customers WHERE id = ?', [req.params.id]);
    res.json(customer[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete customer' });
  }
};
