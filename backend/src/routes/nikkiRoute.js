import express from 'express';
import { getNikkis } from '../controllers/nikkiController.js'; // Import controllers

const router = express.Router(); // Using router

router.get('/', getNikkis);

export default router;