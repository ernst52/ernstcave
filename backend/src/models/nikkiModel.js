// Route → Controller → Service → Model
/*
Controller — only cares about HTTP stuff. Read request, send response, that's it
Service — business logic, the "rules" of your app
Model — only talks to database
*/
import pool from '../config/db.js';

// GET
export async function getAllNikkis(){
    const result = await pool.query('SELECT * FROM nikki');
    return result.rows;
}

export async function getNikkiBySlug(slug){ // DON'T FORGET TO PASS IT DOWN!
    const result = await pool.query('SELECT * FROM nikki WHERE slug = $1', [slug]) // you passes slug to $1, you pass parameters to pg it maps to $1 also no ; pg no like
    return result.rows[0]; // result.rows[0] not result.rows you're fetching one entry not a list
}

// POST
// RETURNING * tells Postgres to also return the row that was just inserted/updated, like a SELECT on that row automatically.
export async function createNikki(slug, title, create_date, preview, tags, nikki_content){
    const result = await pool.query('INSERT INTO nikki (slug, title, create_date, preview, tags, nikki_content) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
        [slug, title, create_date, preview, tags, nikki_content]
    )
    return result.rows[0];
}

// PUT or PATCH?? For a journal entry editor where you're editing title, content etc all at once PUT makes more sense.
export async function updateNikki(title, preview, tags, nikki_content, slug){
    const result = await pool.query('UPDATE nikki SET title = $1, preview = $2, tags = $3, nikki_content = $4 WHERE slug = $5', 
        [title, preview, tags, nikki_content, slug])
    return result.rows[0];
}

// DELETE
export async function deleteNikki(slug){
    const result = await pool.query('DELETE FROM nikki WHERE slug = $1', [slug])
    return result.rowCount; // returns 1 if deleted, 0 if slug not found
}
