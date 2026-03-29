import express from 'express';
import {
  loginAdmin,
  getAllAdmins,
  getAdminById,
  createAdmin,
  updateAdmin,
  deleteAdmin,
  logoutAdmin
} from '../controllers/adminController.js';

const router = express.Router();
router.post('/admin/login', loginAdmin);
router.get('/admin', getAllAdmins);
router.get('/admin/:id', getAdminById);
router.post('/admincreate', createAdmin);
router.put('/admin/:id', updateAdmin);
router.delete('/admin/:id', deleteAdmin);
router.post('/admin/logout', logoutAdmin); 
export default router;