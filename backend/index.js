import express from 'express'; // These niggas are important! For easy routing!
import dotenv from 'dotenv'; // For .env
import helmet from 'helmet'; // For securing thing automatically setting a bunch of HTTP security headers 
import morgan from 'morgan'; // for logging HTTP requests
import cookieParser from 'cookie-parser';
import cors from 'cors';

import pool from './src/config/db.js'; // Pool, so every request won't opens a brand new connection
// With this app starts → pool opens 10 connections and keeps them ready
import nikkiRouter from './src/routes/nikkiRoute.js' // It literally said it, from route so you don't have to spam app.get, app.post here
import adminRouter from './src/routes/adminRoute.js'
import uploadRouter from './src/routes/uploadRoute.js'
import { authMiddleware } from './src/middleware/authMiddleware.js';
import { errorHandler } from './src/middleware/errorHandler.js';

/* Exmaple if we didn't use route
app.get('/', (req, res) =>{
    console.log("Hey bro")
    
    res.send("Sup bro")
})
*/

// CONFIGS
dotenv.config(); // Loads env file into process.env
const app = express(); // Using express
app.use(express.static('../frontend')); // FOR NOW, also btw this one let you see the frontend stuff
app.use(helmet()); // It just quietly sets secure HTTP headers on every response.
app.use(morgan('dev')); // For logging every request with method, path, status code and response time.
app.use(express.json()); // For turning fetched json into readable chunks used to be const bodyParser = require('body-parser'); but that's ancient
app.use(cookieParser()); // Make cookies readable
app.use(cors({
    origin: 'http://localhost:5000',
    credentials: true
})); // This config applies to all routes

// MAIN

// Nikki
app.use('/api/nikki', nikkiRouter); // Calling in route
// app.use('/api/nikki:slug', nikkiRouter); Don't need this, Express is smart enough to match the full path. Route handles all the stuff

// Admin
app.use('/api/admin', adminRouter);

// Upload
app.use('/api/upload', uploadRouter);                
app.use('/uploads', authMiddleware, express.static('uploads')); // Static because the images are just files sitting on your server's filesystem.
//  Without express.static, Express doesn't know how to serve them, a request to http://localhost:5000/uploads/images/nikki/DNB.jpg would just return 404.

// Error handler
app.use(errorHandler);

//DB connection test
pool.query('SELECT NOW()', (err, res) => { // SELECT NOW() just returns the current timestamp from Postgres it's the simplest possible query to verify the connection is alive. 
    if (err){
        console.error('DB connection failed:', err);
    } else{
        console.log(`DB connected: ${res.rows[0].now}`)
    }
});

// PORT STUFF
const PORT = process.env.PORT; // Picking up PORT from .env
app.listen(PORT, () => console.log(`Sever running on port: http://localhost:${PORT}`));
app.listen(PORT, () => console.log(`Come here bro: http://localhost:5000/pages/nikki/nikki.html`));

/* Walkthrough example 
POST /api/nikki
→ morgan logs the request
→ helmet sets security headers
→ express.json() parses req.body
→ router matches /api/nikki POST
→ validate(createNikkiSchema) checks req.body
    → invalid? next(err) → errorHandler → response 400
→ conCreateNikki gets req, res, next
→ serviceCreateNikki checks business rules
    → slug exists? throw error → next(err) → errorHandler → response 400
→ createNikki (model) runs SQL query
→ Postgres returns row
→ back up to service → back up to controller
→ res.status(201).json(data) → response 201
*/