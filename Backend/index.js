import { API_BASE_URL, FRONTEND_URL } from "./config.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import sessionMiddleware from "./middleware/sessionMiddleware.js";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// ====================== CONFIG ======================
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ====================== HTTP SERVER ======================
const server = http.createServer(app);

// ====================== MIDDLEWARE ======================

// CORS
app.use(
  cors({
    origin: [FRONTEND_URL],
    // origin: ["https://chakreesis-001-site31.anytempurl.com"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Session
app.use(sessionMiddleware);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logger middleware for debugging
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.originalUrl}`);
  next();
});

const uploadsPath = path.join(process.cwd(), "uploads");

// Log requests to uploads
app.use("/uploads", (req, res, next) => {
  const fullPath = path.join(uploadsPath, req.url);
  console.log("Requested file:", fullPath);
  next();
});

// Serve uploads
app.use("/uploads", express.static(uploadsPath));

const buildPath = path.join(process.cwd(), "build");

app.use(express.static(buildPath));

// ====================== API ROUTES ======================
import userRoutes from "./routes/userRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import orderSummaryRoutes from "./routes/orderSummaryRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import returnRoutes from "./routes/returnRoutes.js";
import productRoutes from "./routes/adminRoutes/productRoutes.js";
import orderRoutes from "./routes/adminRoutes/ordersRoutes.js";
import customerRoutes from "./routes/adminRoutes/customerRoutes.js";
import discountRoutes from "./routes/adminRoutes/discountsRoutes.js";
import inventoryRoutes from "./routes/adminRoutes/inventoryRoutes.js";
import dashboardRoutes from "./routes/adminRoutes/dashboardRoutes.js";
import contentRoutes from "./routes/adminRoutes/contentRoutes.js";
import taxesRoutes from "./routes/adminRoutes/taxesRoutes.js";
import supportRoutes from "./routes/adminRoutes/supportRoutes.js";
import adminRoutes from "./routes/adminRoutes/adminRoutes.js";
import categoriesRoutes from "./routes/adminRoutes/categoriesRoutes.js";
import brandRoutes from "./routes/adminRoutes/brandRoutes.js";
import dealsRoutes from "./routes/adminRoutes/dealsRoutes.js";
import pincodeRoutes from "./routes/pincodeRoutes.js";
import unitsRoutes from "./routes/adminRoutes/unitsRoutes.js";
import productDiscountRoutes from "./routes/adminRoutes/productdiscountRoutes.js";
import shippingRoutes from "./routes/adminRoutes/shippingRoutes.js";
import adminorderRoutes from "./routes/adminRoutes/adminorderRoutes.js";
import notificationRoutes from "./routes/adminRoutes/notificationRoutes.js";

import carouselRoutes from "./routes/adminRoutes/carouselRoutes.js";
import deliveryBoyRoutes from "./routes/adminRoutes/deliveryBoyRoutes.js";
import deliveryBoyTaskRoutes from "./routes/deliveryBoyTaskRoutes.js";
import storeBillingRoutes from "./routes/adminRoutes/storeBillingRoutes.js";

// User / Client APIs
app.use("/api", userRoutes);
app.use("/api/newsletters", newsletterRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wish", wishlistRoutes);
app.use("/api/searchs", searchRoutes);
app.use("/api/contact", contactRoutes);
import settingsRoutes from "./routes/adminRoutes/settingsRoutes.js";
app.use("/api/order", orderSummaryRoutes);
app.use("/api/admin/settings", settingsRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/review", reviewRoutes);
app.use("/api/return", returnRoutes);
app.use("/api/units", unitsRoutes);

// Admin panel APIs
app.use("/api/adminproducts", productRoutes);
app.use("/api/adminorder", orderRoutes);
app.use("/api/admin/customers", customerRoutes);
app.use("/api/admindiscount", discountRoutes);
app.use("/api/admin/inventory", inventoryRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/content", contentRoutes);
app.use("/api/admin/carousel", carouselRoutes);
app.use("/api", shippingRoutes);
app.use("/api/tax", taxesRoutes);
app.use("/api/admin/support", supportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/brand", brandRoutes);
app.use("/api/pincode", pincodeRoutes);
app.use("/api/product-discounts", productDiscountRoutes);
app.use("/api/dealproduct", dealsRoutes);

// ✅ Add Notification Routes - ADD THIS
app.use("/api/admin/notifications", notificationRoutes);
app.use("/api/adminorder", adminorderRoutes);
app.use("/api/admin/delivery-boys", deliveryBoyRoutes);
app.use("/api/delivery-boy", deliveryBoyTaskRoutes);
app.use("/api/admin/store-billing", storeBillingRoutes);

// ====================== TEST / DEBUG ======================
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend server is running!", port: PORT });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "OK",
    message: "Server is running",
    timestamp: new Date().toISOString(),
    paths: { currentDir: __dirname, buildPath },
  });
});

app.get("/api/debug/db-test", async (req, res) => {
  try {
    const db = await import("./config/db.js");
    const [result] = await db.default.query("SELECT 1 as test");
    res.json({ success: true, message: "Database connected", data: result });
  } catch (err) {
    console.error("DB test failed:", err);
    res.status(500).json({
      success: false,
      message: "DB connection failed",
      error: err.message,
    });
  }
});

// ====================== API 404 ======================
app.use(/^\/api\//, (req, res) => {
  console.log(`❌ API route not found: ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    error: "API endpoint not found",
    path: req.originalUrl,
  });
});

// ====================== REACT SPA FALLBACK ======================
app.get(/^(?!\/api\/|\/assets\/|\/uploads\/).*/, (req, res) => {
  res.sendFile(path.join(buildPath, "index.html"));
});

// ====================== GLOBAL ERROR HANDLER ======================
app.use((err, req, res, next) => {
  console.error("💥 Global Error Handler:", err);
  if (req.path.startsWith("/api/")) {
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
      message:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Something went wrong",
    });
  }
  res.sendFile(path.join(buildPath, "index.html"));
});

// ====================== START SERVER ======================
server.listen(PORT, () => {
  console.log(`🚀 Server running on ${API_BASE_URL}`);
  console.log(`📡 API endpoints available at ${API_BASE_URL}/api`);
  console.log("🔔 Notifications endpoint active");
});
