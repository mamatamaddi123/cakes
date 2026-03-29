import express from "express";
import { createReturn, deleteReturn, getAllReturns, getReturnById, updateReturn } from "../controller/returnController.js";



const router = express.Router();

// CRUD APIs
router.post("/add", createReturn);       // Create return request
router.get("/get", getAllReturns);       // Get all returns (admin)
router.get("/:id", getReturnById);    // Get single return
router.put("update/:id", updateReturn);     // Update return (status, details, etc.)
router.delete("remove/:id", deleteReturn);  // Delete return request

export default router;
