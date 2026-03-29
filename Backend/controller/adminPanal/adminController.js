import db from '../../db/config.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';


export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find admin by email
    const [rows] = await db.query("SELECT * FROM admins WHERE email = ?", [email]);

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const admin = rows[0];

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // 3. Generate JWT token
    const token = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.JWT_SECRET || "yourSecretKey", // use .env in production
      { expiresIn: "7d" }
    );

    // 4. Respond without password
    res.json({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};


export const getAllAdmins = async (req, res) => {
  try {
    const [admins] = await db.query('SELECT id, name, email, role, created_at FROM admins');
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin users' });
  }
};

export const getAdminById = async (req, res) => {
  try {
    const [admin] = await db.query(
      'SELECT id, name, email, role, created_at FROM admins WHERE id = ?',
      [req.params.id]
    );

    if (!admin.length) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    res.json(admin[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch admin user' });
  }
};

export const createAdmin = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10); // bcryptjs works the same way
    const [result] = await db.query(
      'INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'admin']
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create admin user' });
  }
};

export const updateAdmin = async (req, res) => {
  const { name, email, role } = req.body;
  try {
    await db.query(
      'UPDATE admins SET name=?, email=?, role=? WHERE id=?',
      [name, email, role, req.params.id]
    );
    res.json({ message: 'Admin user updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update admin user' });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    await db.query('DELETE FROM admins WHERE id = ?', [req.params.id]);
    res.json({ message: 'Admin user deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete admin user' });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    // Simply respond to let client clear the token
    res.clearCookie('token'); // Name of the cookie
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
};

export const registerAdmin = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // 1. Check if email already exists
    const [existing] = await db.query('SELECT id FROM admins WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Insert new admin
    const [result] = await db.query(
      'INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'admin']
    );

    // 4. Respond with success
    res.status(201).json({
      message: 'Admin registered successfully',
      id: result.insertId,
      name,
      email,
      role: role || 'admin',
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Admin registration failed' });
  }
};