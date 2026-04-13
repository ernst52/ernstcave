import express from 'express';
import { getAdmins, conLoginAdmin } from '../controllers/adminController.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// GET
router.get('/', getAdmins);

// POST
router.post('/', conLoginAdmin);

export default router;