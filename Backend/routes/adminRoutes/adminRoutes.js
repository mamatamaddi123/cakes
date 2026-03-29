import express from 'express';
import { createAdmin, deleteAdmin, getAdminById, getAllAdmins, loginAdmin, logoutAdmin, registerAdmin, updateAdmin } from '../../controller/adminPanal/adminController.js';



const router = express.Router();
router.post('/login', loginAdmin);
router.get('/', getAllAdmins); // GET /api/admin
router.get('/:id', getAdminById); // GET /api/admin/:id
router.post('/create', createAdmin); // POST /api/admin/create
router.put('/:id', updateAdmin); // PUT /api/admin/:id
router.delete('/:id', deleteAdmin); // DELETE /api/admin/:id
router.post('/logout', logoutAdmin); // POST /api/admin/logout
router.post('/register', registerAdmin); // POST /api/admin/register
export default router;