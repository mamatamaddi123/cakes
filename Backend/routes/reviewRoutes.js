// routes/reviewRoutes.js
import express from "express";
import upload from "../middleware/multer.js";
import { addReview, deleteReview, getReviewsByProduct, getUserReviews, hasReviewed, updateReview, getReviewDetails } from "../controller/reviewController.js";

const router = express.Router();

// ✅ Specific routes FIRST
router.post("/add", upload.array("images"), addReview); // Changed to "images" for consistency
router.get("/getreview", getUserReviews);
router.get("/has-reviewed/:userId/:productId", hasReviewed);
router.get("/details/:reviewId", getReviewDetails); // Fixed route path

// ✅ Parameterized routes LAST
router.put("/update/:id", upload.array("images"), updateReview);
router.delete("/remove/:id", deleteReview);
router.get("/:productId", getReviewsByProduct); // Changed from :id to :productId for clarity

export default router;