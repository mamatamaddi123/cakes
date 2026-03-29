import db from "../db/config.js";
import bcrypt from "bcrypt";
import sendOtp from "../utils/sendOtp.js";
import fs from "fs";
import path from "path";

export const registerUser = async (req, res) => {
  const { fullname, email, phonenumber, password } = req.body;

  if (!fullname || !email || !phonenumber || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    const [existing] = await db.query(
      "SELECT * FROM users_register WHERE email=?",
      [email],
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already register" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users_register (fullname, email, phonenumber, password) VALUES (?, ?, ?, ?)",
      [fullname, email, phonenumber, hashedPassword],
    );
    return res
      .status(201)
      .json({
        message: "User registerd successfully",
        userId: result.insertId,
      });
  } catch (err) {
    console.error("Registration error", err);
    return res.status(500).json({ message: "server error" });
  }
};

// Helper function to construct profile URL consistently
const constructProfileUrl = (profile, req) => {
  if (!profile) return null;
  
  // If already a full URL, return as is
  if (profile.startsWith('http://') || profile.startsWith('https://')) {
    return profile;
  }
  
  // If starts with /uploads, construct full URL
  if (profile.startsWith('/uploads/')) {
    return `${req.protocol}://${req.get("host")}${profile}`;
  }
  
  // If just filename, construct full path
  return `${req.protocol}://${req.get("host")}/uploads/users/${profile}`;
};

// Helper function to get user with profile URL
const getUserWithProfileUrl = async (userId, req) => {
  const [rows] = await db.query(
    "SELECT id, fullname, email, phonenumber, gender, address, profile FROM users_register WHERE id = ?",
    [userId]
  );
  
  if (rows.length === 0) return null;
  
  const user = rows[0];
  user.profileUrl = constructProfileUrl(user.profile, req);
  
  return user;
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const [users] = await db.query(
      "SELECT * FROM users_register WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Create clean user object for session
    const sessionUser = {
      id: user.id,
      email: user.email,
      fullname: user.fullname,
      phonenumber: user.phonenumber,
      gender: user.gender,
      address: user.address,
      profile: user.profile,
      profileUrl: constructProfileUrl(user.profile, req)
    };

    // Save in session
    req.session.user = sessionUser;

    return res.status(200).json({
      message: "Login successful",
      user: sessionUser,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server Error" });
  }
};

export const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Server error during logout" });
    }
    res.clearCookie("ecommerce_user_sid");
    return res.status(200).json({ message: "Logout Successfully" });
  });
};

export const getSessionUser = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(200).json({ message: "Not authenticated", user: null });
    }

    // Always fetch fresh data from database
    const user = await getUserWithProfileUrl(req.session.user.id, req);
    
    if (!user) {
      // User doesn't exist in DB anymore, clear session
      req.session.destroy();
      return res.status(401).json({ message: "User not found", user: null });
    }

    // Update session with fresh data
    req.session.user = user;

    res.json({ user });
  } catch (err) {
    console.error("Session fetch error:", err);
    res.status(500).json({ message: "Server error", user: null });
  }
};

// Request reset OTP
export const requestReset = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const [user] = await db.query(
      'SELECT * FROM users_register WHERE LOWER(email) = LOWER(?)',
      [email]
    );

    if (user.length === 0) {
      return res.status(400).json({ message: 'Email not registered' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await db.query(
      'INSERT INTO otps (email, otp, purpose) VALUES (?, ?, ?)',
      [email, otp, 'reset']
    );

    await sendOtp(email, otp);

    res.status(200).json({ message: 'OTP sent to email' });
  } catch (err) {
    console.error('Error in requestReset:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const verifyResetOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM otps WHERE LOWER(email) = LOWER(?) AND purpose = "reset" ORDER BY created_at DESC LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: 'OTP not found. Please request again.' });
    }

    const otpData = rows[0];
    const createdTime = new Date(otpData.created_at).getTime();
    const expiryTimeMs = 2 * 60 * 1000;

    if (Date.now() - createdTime > expiryTimeMs) {
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    if (otpData.otp.toString() !== otp.toString()) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    await db.query('DELETE FROM otps WHERE email = ? AND purpose = "reset"', [email]);

    res.status(200).json({ message: 'OTP verified successfully' });
  } catch (err) {
    console.error('Error in verifyResetOtp:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const resetPassword = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "UPDATE users_register SET password = ? WHERE LOWER(email) = LOWER(?)",
      [hashedPassword, email]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("Error in resetPassword:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.session.user?.id;
    if (!userId) {
      return res.status(200).json({ success: false, message: "Not logged in", user: null });
    }

    const user = await getUserWithProfileUrl(userId, req);
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate that the user is updating their own profile
    if (!req.session.user || req.session.user.id !== parseInt(id)) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    // Fetch existing user to get current values
    const [rows] = await db.query("SELECT * FROM users_register WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const existingUser = rows[0];

    // Prepare update values - use new values if provided, otherwise keep existing
    const fullname = req.body.fullname?.trim() || existingUser.fullname;
    const gender = req.body.gender?.trim() || existingUser.gender;
    const address = req.body.address?.trim() || existingUser.address;

    // Handle profile image
    let profile = existingUser.profile; // Keep existing by default
    let oldProfilePath = null;

    if (req.file) {
      // New file uploaded
      profile = `/uploads/users/${req.file.filename}`;
      
      // Store old profile path for cleanup
      if (existingUser.profile && !existingUser.profile.startsWith('http')) {
        oldProfilePath = existingUser.profile.startsWith('/uploads/') 
          ? existingUser.profile.substring(1) 
          : `uploads/users/${existingUser.profile}`;
      }
    }

    console.log(`Updating user ${id}:`, {
      fullname,
      gender,
      address,
      newProfile: profile,
      oldProfile: existingUser.profile,
      fileUploaded: !!req.file
    });

    // Update database
    const [updateResult] = await db.query(
      `UPDATE users_register 
       SET fullname=?, gender=?, address=?, profile=? 
       WHERE id=?`,
      [fullname, gender, address, profile, id]
    );

    if (updateResult.affectedRows === 0) {
      return res.status(400).json({ success: false, message: "Update failed" });
    }

    // Clean up old profile image if new one was uploaded
    if (oldProfilePath && req.file) {
      try {
        if (fs.existsSync(oldProfilePath)) {
          fs.unlinkSync(oldProfilePath);
          console.log(`Deleted old profile image: ${oldProfilePath}`);
        }
      } catch (cleanupErr) {
        console.warn(`Failed to delete old profile image: ${oldProfilePath}`, cleanupErr);
      }
    }

    // Get updated user data
    const updatedUser = await getUserWithProfileUrl(parseInt(id), req);
    
    if (!updatedUser) {
      return res.status(500).json({ success: false, message: "Failed to fetch updated user" });
    }

    // Update session with fresh data
    req.session.user = updatedUser;

    console.log('Updated user session:', {
      id: updatedUser.id,
      profile: updatedUser.profile,
      profileUrl: updatedUser.profileUrl
    });

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};