import { uploadNikkiImage } from '../middleware/upload.js';
import { conUploadNikkiImage } from '../controllers/uploadController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import express from 'express';
const router = express.Router();

//Nikki upload
router.post('/nikki', authMiddleware, uploadNikkiImage.single('image'), conUploadNikkiImage);

export default router;