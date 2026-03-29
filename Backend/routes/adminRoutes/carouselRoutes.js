import express from "express";
import upload from "../../middleware/multer.js";
import {
  createCarouselSlide,
  deleteCarouselSlide,
  getCarouselSlides,
  updateCarouselSlide,
} from "../../controller/adminPanal/carouselController.js";

const router = express.Router();

router.get("/", getCarouselSlides);
router.post("/", upload.single("carousel_image"), createCarouselSlide);
router.put("/:id", upload.single("carousel_image"), updateCarouselSlide);
router.delete("/:id", deleteCarouselSlide);

export default router;
