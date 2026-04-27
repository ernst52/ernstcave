// This is where business logic lives!! Like y'know main logic, not in controller, controller only for http stuff
import { getAllNikkis, getNikkiBySlug, createNikki, updateNikki, deleteNikki, getMaxNikkiSlug, updateContent } from "../models/nikkiModel.js"; 
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// GET
export async function fetchAllNikkis() {
    return await getAllNikkis(); // From model
}

export async function fetchNikkiBySlug(slug) {
    return await getNikkiBySlug(slug);
}

// Get max
export async function fetchMaxNikki() {
    return await getMaxNikkiSlug();
}

// POST
export async function serviceCreateNikki(slug, title, create_date, preview, tags, nikki_content) {
    const checkSlugExists = await fetchNikkiBySlug(slug); // Doesn't have anything to do with controller here, it just jumps to model by using create slug
    if (checkSlugExists) { // if anything came back, it exists
        throw new Error("Slug already exist!")
    }

    return await createNikki(slug, title, create_date, preview, tags, nikki_content);
}

// PUT
export async function serviceUpdateNikki(title, preview, tags, slug) {
    const checkSlugExists = await fetchNikkiBySlug(slug);
    if (checkSlugExists) {
        return await updateNikki(title, preview, tags, slug);
    } else {
        throw new Error("Entry does not exist!")
    };
}

// PATCH
export async function serviceUpdateContent(nikki_content, slug) {
    const entry = await fetchNikkiBySlug(slug);
    if (!entry) throw new Error("Entry does not exist!")
    
    // fetch image
    const content = entry.nikki_content;
    const regex = /<img[^>]+src="([^"]+)"/g;
    const matches = [...content.matchAll(regex)];
    const imageLink = matches.map(m => m[1]); 

    // save
    await updateContent(nikki_content, slug);
    
    // new
    const updatedEntry = await fetchNikkiBySlug(slug);
    const updatedContent = updatedEntry.nikki_content;
    const updatedMatches = [...updatedContent.matchAll(regex)];
    const updatedImageLink = updatedMatches.map(m => m[1]); 

    const removedImages = imageLink.filter(url => !updatedImageLink.includes(url));
    for (const file of removedImages) {
        const filename = path.basename(file);
        const filePath = path.join(__dirname, `../../uploads/images/nikki/${filename}`);
        try {
            await fs.unlink(filePath);
        } catch(err) {
            console.warn(`File not found, skipping: ${filename}`);
        }
    }

    return updatedEntry // It's returning whole ass data same as updateContent(nikki_content, slug); so no worries
}

// DELETE
export async function serviceDeleteNikki(slug) {
    const entry = await fetchNikkiBySlug(slug);
    if (!entry) throw new Error("Entry does not exist!")
    
    // Delete existing images
    const content = entry.nikki_content;
    const regex = /<img[^>]+src="([^"]+)"/g;
    const matches = [...content.matchAll(regex)];
    const imageLink = matches.map(m => m[1]); 

    /* it works but doesn't integrate with async/await. Errors are handled separately in the callback. Which is different. Use method below.
    imageLink.forEach((file) => {
        let filename = path.basename(file);
        const filePath = path.join(__dirname, `../../uploads/images/nikki/${filename}`);

        fs.unlink(filePath, (err) => {
            if (err) console.error(err);
        });
    })
    */

    for (const file of imageLink) {
        const filename = path.basename(file);
        const filePath = path.join(__dirname, `../../uploads/images/nikki/${filename}`);
        try {
            await fs.unlink(filePath);
        } catch(err) {
            console.warn(`File not found, skipping: ${filename}`);
        }
    }


    return await deleteNikki(slug)
    
}

/*
 Right now it looks pointless but service is where business logic lives later. For example:
javascriptexport async function fetchAllNikkis() {
    const nikkis = await getAllNikkis();
    // future: filter out drafts
    // future: sort by date
    // future: cache results
    return nikkis;
}
*/

