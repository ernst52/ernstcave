import pool from '../config/db.js';

// GET
export async function getAllAdmins(){
    const result = await pool.query('SELECT * FROM admin');
    return result.rows;
}

export async function getAdminByName(username){
    const result = await pool.query('SELECT * FROM admin WHERE username = $1', [username])
    return result.rows[0];
}