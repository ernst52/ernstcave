// This is where business logic lives!! Like y'know main logic, not in controller, controller only for http stuff
import { getAllNikkis, getNikkiBySlug, createNikki, updateNikki, deleteNikki, getMaxNikkiSlug, updateContent } from "../models/nikkiModel.js";   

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
    const checkSlugExists = await fetchNikkiBySlug(slug);
    if (checkSlugExists) {
        return await updateContent(nikki_content, slug);
    } else {
        throw new Error("Entry does not exist!")
    };
}

// DELETE
export async function serviceDeleteNikki(slug) {
    const checkSlugExists = await fetchNikkiBySlug(slug);
    if (checkSlugExists) {
        return await deleteNikki(slug)
    } else {
        throw new Error("Entry does not exist!")
    };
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

