// Route → Controller → Service → Model
import express from 'express';
import { getNikkis, getOneNikki, conCreateNikki, conUpdateNikki, conDeleteNikki, getMaxNikki, conUpdateContent } from '../controllers/nikkiController.js'; // Import controllers. It's a named export that's why there's {}. If it's default export dont need.
import { validate } from '../middleware/validate.js';
import { createNikkiSchema, updateNikkiSchema } from '../utils/schema.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router(); // Using router

// GET
router.get('/', getNikkis); // From controller
router.get('/maxslug', getMaxNikki) // Above slug so it's gonna match this parameter first. It's a fail proof if it's under slug it'll think max is slug and destroys the system
router.get('/:slug', getOneNikki); // :slug is a URL parameter that's where req.params.slug comes from in controller. 
// When someone hits /api/nikki/jour1, Express captures jour1 as slug.

// POST
router.post('/', authMiddleware, validate(createNikkiSchema), conCreateNikki);

// PUT
router.put('/:slug', authMiddleware, validate(updateNikkiSchema), conUpdateNikki);

// PATCH
router.patch('/:slug', authMiddleware, conUpdateContent);

// DELETE
router.delete('/:slug', authMiddleware, conDeleteNikki);


export default router;