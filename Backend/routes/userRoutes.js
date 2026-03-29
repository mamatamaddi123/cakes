import express from "express";
import upload from "../middleware/multer.js";
import {
  getProfile,
  getSessionUser,
  loginUser,
  logout,
  registerUser,
  requestReset,
  resetPassword,
  updateUserProfile,
  verifyResetOtp,
} from "../controller/userController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logout);
router.get("/session", getSessionUser);
router.post("/request-reset", requestReset);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

router.get("/users", getProfile);
router.put("/users/:id", upload.single("profile"), updateUserProfile);
export default router;
