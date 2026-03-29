// middleware/session.js
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import dotenv from "dotenv";
import pool from '../db/config.js'; // Import the connection pool

dotenv.config();

const MySQLStore = MySQLStoreFactory(session);

// Use the same pool for session store
const sessionStore = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000, // 15 minutes
  expiration: parseInt(process.env.SESSION_MAX_AGE, 10) || 24 * 60 * 60 * 1000, // 1 day
  createDatabaseTable: true,
}, pool); // Pass the connection pool here

const sessionMiddleware = session({
  key: process.env.SESSION_KEY || 'session_id',
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: false, // Don't reset maxAge on every request
  cookie: {
    maxAge: parseInt(process.env.SESSION_MAX_AGE, 10) || 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  },
});

// Handle session store errors
sessionStore.on('error', (error) => {
  console.error('Session store error:', error);
});

sessionStore.on('connect', () => {
  console.log('Session store connected');
});

export default sessionMiddleware;