import express from 'express'; // These niggas are important! For easy routing!
import dotenv from 'dotenv'; // For .env
import helmet from 'helmet';
import morgan from 'morgan';

import pool from './src/config/db.js'; // Pool, so every request won't opens a brand new connection
// With this app starts → pool opens 10 connections and keeps them ready
import nikkiRouter from './src/routes/nikkiRoute.js' // It literally said it, from route so you don't have to spam app.get, app.post here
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
app.use(helmet()); // It just quietly sets secure HTTP headers on every response.
app.use(morgan('dev')); // For logging every request with method, path, status code and response time.
app.use(express.json()); // For turning fetched json into readable chunks used to be const bodyParser = require('body-parser'); but that's ancient

// MAIN
app.use('/api/nikki', nikkiRouter); // Calling in route
// app.use('/api/nikki:slug', nikkiRouter); Don't need this, Express is smart enough to match the full path. Route handles all the stuff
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