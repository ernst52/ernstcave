import { fetchAllAdmins, serviceLoginAdmin } from "../services/adminService.js";

// GET
export async function getAdmins(req, res, next) {
    try {
        const admins = await fetchAllAdmins(); // From service

        console.log('Admins loaded');
        res.status(200).json({
            success: true,
            data: admins
        });
    } catch (err) {
        next(err);
    }
}

// POST
export async function conLoginAdmin (req, res, next) {
    try {
        const { username, password} = req.body;
        const loginAdmin = await serviceLoginAdmin(username, password);

        // We're storing JWT token in cookie so it'll be easy and can be used anywhere
        // res.cookie must come before res.json Once you call res.json() the response is sent and finished, anything after it is ignored. 
        res.cookie("jwt", loginAdmin, { // loginAdmin returned token so it can be used here
            httpOnly: true,
            secure: process.env.NODE_ENV === "production", // only HTTPS in production
            sameSite: "lax", // blocks cross-site requests (helps prevent CSRF) if it's strict. Now I use lax lol it didn't work
            maxAge: (1000 * 60 * 60 * 24) * 7
        });
        
        res.status(200).json({
            success: true,
            message: 'Login successfully!',
            // token: loginAdmin | don't do it lol it'll leak data since it'll store in localstorage unless you're testing
        });  

        console.log("Login successfully")
        
    } catch (err) {
        if (err.message === "Incorrect password!") err.status = 400;
        if (err.message === "Username does not exist!") err.status = 400;
        next(err);
    }
}
// Verify thingy idk
export async function verifyAdmin(req, res) {
    res.json({ success: true, loggedIn: true });
}

// Logout
export async function conLogoutAdmin(req, res, next) {
    try {
       res.clearCookie('jwt') // Cookie name is jwt so.
       
       res.status(200).json({
            success: true,
            message: 'Logout successfully!',
        });

        console.log("Logout successfully")
    } catch (err) {
        next(err);
    }   
}