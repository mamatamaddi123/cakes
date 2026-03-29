import jwt from "jsonwebtoken";

export const authenticateAdmin = (req, res, next) => {
  try {
    if (!req.session || !req.session.adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin not logged in"
      });
    }

    req.admin = {
      id: req.session.adminId
    };

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    });
  }
};

export const authenticateAdminJWT = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ success: false, message: "Admin not logged in" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "yourSecretKey");
    req.admin = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    console.error("Auth JWT error:", error);
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
};
