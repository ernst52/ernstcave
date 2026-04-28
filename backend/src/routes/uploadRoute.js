import { uploadNikkiImage } from '../middleware/upload.js';
import { conUploadNikkiImage, deleteNikkiImage } from '../controllers/uploadController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import express from 'express';
const router = express.Router();

//Nikki upload
router.post('/nikki', authMiddleware, uploadNikkiImage.single('image'), conUploadNikkiImage);
// Orphan preventin
router.delete('/nikki/:filename', authMiddleware, deleteNikkiImage);

export default router;