import express from 'express';
import { getNikkis } from '../controllers/nikkiController.js'; // Import controllers. It's a named export that's why there's {}. If it's default export dont need.

const router = express.Router(); // Using router

router.get('/', getNikkis);

export default router;