import db from "../../db/config.js";

export const getAllCustomers = async (req, res) => {
  try {
    const [customers] = await db.query(`
      SELECT 
        id, 
        fullname as name, 
        email, 
        phonenumber as phone, 
        address,
        '' as city,
        '' as state,
        'India' as country,
        '' as zip_code,
        created_at
      FROM users_register
    `);
    res.json(customers);
  } catch (error) {
    console.error("Error in getAllCustomers:", error);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const [customer] = await db.query(
      `
      SELECT 
        id, 
        fullname as name, 
        email, 
        phonenumber as phone, 
        address,
        '' as city,
        '' as state,
        'India' as country,
        '' as zip_code,
        created_at
      FROM users_register 
      WHERE id = ?
    `,
      [req.params.id],
    );

    if (customer.length === 0) {
      return res.status(404).json({ error: "Customer not found" });
    }
    res.json(customer[0]);
  } catch (error) {
    console.error("Error in getCustomerById:", error);
    res.status(500).json({ error: "Failed to fetch customer" });
  }
};

export const createCustomer = async (req, res) => {
  const {
    name,
    email,
    phone,
    address,
    city,
    state,
    country,
    zip_code,
    password,
  } = req.body;
  try {
    // Note: users_register expects fullname and phonenumber
    // Also city/state/country/zip_code are not in users_register table
    // We'll store concatenated address if needed, or just address
    const [result] = await db.query(
      "INSERT INTO users_register (fullname, email, phonenumber, address, password) VALUES (?, ?, ?, ?, ?)",
      [name, email, phone, address, password || "password123"],
    );
    const [newCustomer] = await db.query(
      "SELECT id, fullname as name, email, phonenumber as phone, address FROM users_register WHERE id = ?",
      [result.insertId],
    );
    res.status(201).json(newCustomer[0]);
  } catch (error) {
    console.error("Error in createCustomer:", error);
    res.status(500).json({ error: "Failed to create customer" });
  }
};

export const updateCustomer = async (req, res) => {
  const { name, email, phone, address } = req.body;
  try {
    await db.query(
      "UPDATE users_register SET fullname = ?, email = ?, phonenumber = ?, address = ? WHERE id = ?",
      [name, email, phone, address, req.params.id],
    );
    const [updatedCustomer] = await db.query(
      "SELECT id, fullname as name, email, phonenumber as phone, address FROM users_register WHERE id = ?",
      [req.params.id],
    );
    res.json(updatedCustomer[0]);
  } catch (error) {
    console.error("Error in updateCustomer:", error);
    res.status(500).json({ error: "Failed to update customer" });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    await db.query("DELETE FROM users_register WHERE id = ?", [req.params.id]);
    res.json({ message: "Customer deleted" });
  } catch (error) {
    console.error("Error in deleteCustomer:", error);
    res.status(500).json({ error: "Failed to delete customer" });
  }
};
