import express from 'express';
import { addPincode, bulkUploadPincodes, checkPincodeDelivery, deletePincode, getAllPincodes, getCitiesByDistrict, getDistrictsByState, getPincodeFilters, updatePincode } from '../controller/pincodesController.js';


const router = express.Router();

// Admin routes
router.get('/admin/pincodes', getAllPincodes);
router.post('/add/pincodes', addPincode);
router.put('/admin/pincodes/:id', updatePincode);
router.delete('/admin/pincodes/:id', deletePincode);
router.post('/admin/pincodes/bulk-upload', bulkUploadPincodes);
router.get('/admin/pincodes/filters', getPincodeFilters);
router.get('/admin/pincodes/districts/:state', getDistrictsByState);
router.get('/admin/pincodes/cities/:district', getCitiesByDistrict);

// Public route
router.get('/check-delivery/:pincode', checkPincodeDelivery);

export default router;