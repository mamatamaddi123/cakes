import multer from "multer";
import fs from "fs";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "uploads/misc/"; // default

    // Convert URL to lowercase for case-insensitive matching
    const url = req.originalUrl.toLowerCase();

    if (url.includes("/user")) {
      folder = "uploads/users/";
    } else if (url.includes("/categor")) {
      folder = "uploads/categories/";
    } else if (url.includes("/review")) {
      folder = "uploads/reviews/";
    } else if (url.includes("/product") || url.includes("/adminproduct")) {
      folder = "uploads/products/";
    } else if (url.includes("/deals") || url.includes("/dealproducts")) {
      folder = "uploads/deals/";
    } else if (url.includes("/carousel")) {
      folder = "uploads/carousel/";
    } else if (url.includes("/dealproduct")) {
      folder = "uploads/deals/"; // Handle dealproduct routes
    } else if (url.includes("/settings")) {
      folder = "uploads/settings/";
    }

    // Create folder if it doesn't exist
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    console.log(`Uploading to folder: ${folder} for URL: ${req.originalUrl}`);
    cb(null, folder);
  },

  filename: function (req, file, cb) {
    // Generate a unique filename with timestamp and original name
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    const cleanName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, "_");
    cb(null, uniqueSuffix + "-" + cleanName + ext);
  },
});

// Allow only image files (but allow non-image fields like variations)
const fileFilter = (req, file, cb) => {
  // Special handling for product routes with variations
  const isProductRoute = req.originalUrl.toLowerCase().includes("/product");
  const isDealRoute = req.originalUrl.toLowerCase().includes("/deal");

  // Skip filtering for fields that might contain JSON/text data
  const skipFields = [
    "variations",
    "existingImages",
    "existingImages[]",
    "existing_images[]",
    "existing_images",
    "variations[]",
  ];

  if (skipFields.includes(file.fieldname)) {
    // Accept this field but mark it as non-image
    file.isTextData = true;
    return cb(null, true);
  }

  // For actual image files
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Only image files are allowed! Received: ${file.mimetype} for field: ${file.fieldname}`,
      ),
      false,
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 10, // Maximum number of files
  },
});

// Middleware to handle JSON/text fields in multipart form
export const handleMultipartJson = (req, res, next) => {
  // Process text fields from FormData
  if (req.files) {
    // Filter out text data files
    const textFiles = req.files.filter((file) => file.isTextData);
    const imageFiles = req.files.filter((file) => !file.isTextData);

    // Process text files
    textFiles.forEach((file) => {
      try {
        const content = file.buffer.toString("utf8");
        if (
          file.fieldname === "existingImages" ||
          file.fieldname === "existingImages[]"
        ) {
          req.body.existingImages = content;
        } else if (file.fieldname.includes("variations")) {
          req.body.variations = JSON.parse(content);
        }
      } catch (error) {
        console.log(`⚠️ Could not parse ${file.fieldname}:`, error.message);
      }
    });

    // Keep only image files in req.files
    req.files = imageFiles;
  }

  // Also check body for variations sent as text field
  if (req.body.variations && typeof req.body.variations === "string") {
    try {
      req.body.variations = JSON.parse(req.body.variations);
    } catch (error) {
      console.log("⚠️ Variations field is not valid JSON, keeping as string");
    }
  }

  next();
};

export default upload;
