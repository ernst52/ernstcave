import { getAllAdmins, getAdminByName } from "../models/adminModel.js";
import bcrypt from 'bcrypt'
import { generateToken } from "../utils/jwtUtils.js";

// GET
export async function fetchAllAdmins() {
    return await getAllAdmins();
}

export async function fetchAdminByName(username) {
    return await getAdminByName(username);
}

// POST (login)
export async function serviceLoginAdmin(username, password) {
    const checkUsernameExists = await fetchAdminByName(username); 
    if (checkUsernameExists) { 
        const validPassword = await bcrypt.compare(password, checkUsernameExists.password)
        if (!validPassword) throw new Error("Incorrect password!"); 
        return generateToken(checkUsernameExists.admin_id); // return is needed since generateToken() → returns token → loginAdmin() returns it → controller receives it 
    }

    throw new Error("Username does not exist!")
}