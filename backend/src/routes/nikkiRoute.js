import express from 'express';
import { getNikkis, getOneNikki, conCreateNikki, conUpdateNikki, conDeleteNikki } from '../controllers/nikkiController.js'; // Import controllers. It's a named export that's why there's {}. If it's default export dont need.

const router = express.Router(); // Using router

// GET
router.get('/', getNikkis); // From controller
router.get('/:slug', getOneNikki); // :slug is a URL parameter that's where req.params.slug comes from in controller. 
// When someone hits /api/nikki/jour1, Express captures jour1 as slug.

// POST
router.post('/', conCreateNikki);

// PUT
router.put('/:slug', conUpdateNikki);

// DELETE
router.delete('/:slug', conDeleteNikki);


export default router;