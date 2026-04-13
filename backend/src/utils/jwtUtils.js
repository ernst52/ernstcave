import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config(); 

export const generateToken = (adminId) =>{
    const payload = { id: adminId }; // Payload is just data you embed inside the token. Like admin_id is now inside the token string
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

    return token;
}