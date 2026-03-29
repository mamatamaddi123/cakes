import express from "express";
import { addDeliveryAddress, checkPincode, deleteDeliveryAddress, getDeliveryAddresses, getOrdersByUser, getOrderSummary, loginOrSignup, placeOrder, updateDeliveryAddress } from "../controller/ordersummaryController.js";



const router = express.Router();
router.post("/login", loginOrSignup);
router.post('/add', addDeliveryAddress); // Create
router.get('/:userId', getDeliveryAddresses); // Read
router.put('/update/:addressId', updateDeliveryAddress); // Update
router.delete('/delete/:addressId', deleteDeliveryAddress); // Delete
router.get("/summary/:userId", getOrderSummary);
router.post("/place-order", placeOrder);
router.get("/user/:userId", getOrdersByUser); 
router.post('/check', checkPincode);


export default router;
