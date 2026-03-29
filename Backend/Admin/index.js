import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/ordersRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import discountRoutes from "./routes/discountsRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import shippingRoutes from "./routes/shippingRoutes.js";
import taxesRoutes from "./routes/taxesRotes.js";
import supportRoutes from "./routes/supportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import db from "./config/db.js"; // DB connection

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // ✅ Allow frontend to connect
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
app.get("/", (req, res) => {
  res.send(" Hello");
});

// Routes
app.use("/api", productRoutes);
app.use("/api", orderRoutes);
app.use("/api", customerRoutes);
app.use("/api", discountRoutes);
app.use("/api", inventoryRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", contentRoutes);
app.use("/api", shippingRoutes);
app.use("/api", taxesRoutes);
app.use("/api", supportRoutes);
app.use("/api", adminRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

import { API_BASE_URL } from "../config.js";

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `✅ Server is running on ${API_BASE_URL}`,
  );
});
