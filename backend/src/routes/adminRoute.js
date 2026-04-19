import express from 'express';
import { getAdmins, conLoginAdmin, conLogoutAdmin, verifyAdmin } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';
import { loginAdmin } from '../utils/schema.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET
router.get('/', getAdmins);

// POST
router.post('/', validate(loginAdmin), conLoginAdmin);
router.get('/verify', authMiddleware, verifyAdmin);
router.post('/logout', conLogoutAdmin);

export default router;