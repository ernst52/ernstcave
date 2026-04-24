// Controller handles req/res only, doesn't know about DB
import fs from 'fs/promises'; // It's for read/write files
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { fetchAllNikkis, fetchNikkiBySlug, serviceCreateNikki, serviceUpdateNikki, serviceDeleteNikki, fetchMaxNikki, serviceUpdateContent } from '../services/nikkiService.js';
import console from 'console';

//For __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Sample
/*
export async function getNikkis(req, res) {
    try {
        console.log(__dirname)
        const data = await fs.readFile(join(__dirname, '../../../content/nikki.json'), 'utf8'); // fs is now reading the file
        // __dirname makes it always work relative to the file itself, no matter where you run node. So no random “file not found” errors if your working directory changes.
        const nikkis = JSON.parse(data).entries;
        
        res.json(nikkis);
        console.log('Nikkis loaded')
       
    } catch (err) {
        console.error(err);
        res.status(500).send('NIKKI NOT FOUND LOL')
    }
};
*/

// Real
// GET
export async function getNikkis(req, res, next) {
    try {
        const nikkis = await fetchAllNikkis(); // From service

        console.log('Nikkis loaded');
        res.status(200).json({
            success: true,
            data: nikkis
        });
    } catch (err) {
        next(err);
    }
}

export async function getOneNikki (req, res, next) {
    try {
        const { slug } = req.params; // Resquestsfrom this /api/nikki/jour1
        const nikki = await fetchNikkiBySlug(slug); // slug will literally passes down to [slug] in query
  
        console.log('Nikki loaded')
        res.status(200).json({
            success: true,
            data: nikki
        });
    } catch (err) {
        next(err);
    }
}

// Get max
export async function getMaxNikki (req, res, next) {
    try {
        const maxNikki = await fetchMaxNikki();

        console.log('Max nikki loaded')
        res.status(200).json({
            success: true,
            data: maxNikki
        });
    } catch(err) {
        next(err);
    }
}

// POST
export async function conCreateNikki (req, res, next) {
    try {
        const { slug, title, create_date, preview, tags, nikki_content } = req.body;
        const createNikki = await serviceCreateNikki(slug, title, create_date, preview, tags, nikki_content);
        
        console.log('Nikki sucessfully created')
        res.status(201).json({
            success: true,
            message: 'Nikki sucessfully created',
            data: createNikki
        });
    } catch (err) {
        if (err.message === "Slug already exist!") {
            err.status = 400;
        }
        next(err);
    }
}

// PUT
export async function conUpdateNikki (req, res, next) {
    try {
        const { slug } = req.params;
        const { title, preview, tags } = req.body; // The destructuring key must match exactly what's sent in the request body!
        const updateNikki = await serviceUpdateNikki(title, preview, tags, slug);

        console.log('Nikki sucessfully updated')
        res.status(200).json({
            success: true,
            message: 'Nikki sucessfully updated',
            data: updateNikki
        });
    } catch (err) {
        if (err.message === "Entry does not exist!") {
            err.status = 400;
        }
        next(err);
    }
}

// PATCH
export async function conUpdateContent (req, res, next) {
    try {
        const { slug } = req.params;
        const { nikki_content } = req.body;
        const updateContent = await serviceUpdateContent(nikki_content, slug);

        console.log('Content sucessfully updated')
        res.status(200).json({
            success: true,
            message: 'Content sucessfully updated',
            data: updateContent
        });

    } catch (err) {
         if (err.message === "Entry does not exist!") {
            err.status = 400;
        }
        next(err);
    }
}

// DELETE
export async function conDeleteNikki (req, res, next) {
    try {
        const { slug } = req.params;
        const deleteNikki = await serviceDeleteNikki(slug);

        console.log('Nikki sucessfully deleted')
        res.status(200).json({
            success: true,
            message: 'Nikki sucessfully deleted',
            data: deleteNikki
        });
    } catch (err) {
        if (err.message === "Entry does not exist!") {
            err.status = 400;
        }
        next(err);
    }
}


