import express from 'express';
import { getAdmins, conLoginAdmin, conLogoutAdmin } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// GET
router.get('/', getAdmins);

// POST
router.post('/', conLoginAdmin);
router.post('/logout', conLogoutAdmin);

export default router;